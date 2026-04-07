<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\QuranVerseProgressResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\Course;
use App\Models\QuranVerse;
use App\Models\QuranVerseProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * QuranVerseProgressController — Suivi de la mémorisation des versets du Coran.
 *
 * Responsabilités :
 * - Lister la progression de l'étudiant connecté (filtrable par cours/sourate/verset)
 * - Marquer un verset comme mémorisé (avec déverrouillage progressif)
 * - Marquer un verset comme récité (incrémente le compteur de tentatives)
 * - Fournir les statistiques de mémorisation pour un cours Coran
 *
 * Règle métier centrale :
 * L'apprentissage est SÉQUENTIEL. L'étudiant ne peut mémoriser le verset N
 * que si le verset N-1 est déjà marqué comme mémorisé. Le verset 1 est
 * toujours accessible.
 */
class QuranVerseProgressController extends Controller
{
    use ApiResponseTrait;

    /**
     * Lister les progressions de l'utilisateur connecté.
     *
     * Algorithme :
     * 1. Filtrer par user_id = utilisateur authentifié (sécurité : un étudiant
     *    ne voit jamais la progression d'un autre)
     * 2. Appliquer les filtres optionnels :
     *    - course_id → progression pour un cours spécifique
     *    - surah_id  → progression pour une sourate spécifique
     *    - verse_id  → progression pour un verset spécifique
     * 3. Charger les relations verse, surah, course (eager loading)
     * 4. Retourner la collection sérialisée
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $progress = QuranVerseProgress::where('user_id', $request->user()->id)
            ->with(['verse', 'surah', 'course'])
            ->when($request->filled('course_id'), fn($q) => $q->where('course_id', $request->course_id))
            ->when($request->filled('surah_id'),  fn($q) => $q->where('surah_id', $request->surah_id))
            ->when($request->filled('verse_id'),   fn($q) => $q->where('verse_id', $request->verse_id))
            ->get();

        return $this->success(QuranVerseProgressResource::collection($progress));
    }

    /**
     * Marquer un verset comme mémorisé avec déverrouillage progressif.
     *
     * Algorithme de déverrouillage séquentiel :
     * 1. Vérifier l'inscription active de l'utilisateur au cours lié à cette sourate
     *    → resolveEnrollment() retourne [course, errorResponse]
     *    → Si errorResponse est non null, le renvoyer immédiatement
     * 2. Si le verset N'EST PAS le premier (verse_number > 1) :
     *    a. Rechercher le verset précédent dans la même sourate :
     *       verset_precedent = SELECT * FROM quran_verses
     *                          WHERE surah_id = verset.surah_id
     *                          AND verse_number = verset.verse_number - 1
     *    b. Vérifier qu'il existe un enregistrement de progression pour ce verset
     *       précédent avec is_memorized = true
     *    c. Si le verset précédent N'EST PAS mémorisé → refuser (code 403)
     *       → Cela force l'apprentissage dans l'ordre séquentiel
     * 3. Créer ou récupérer l'enregistrement de progression (firstOrCreate)
     * 4. Mettre à jour : is_memorized = true, completed_at = now()
     * 5. Charger les relations et retourner la progression mise à jour
     *
     * @param  Request    $request
     * @param  QuranVerse $verse  Résolu via route model binding
     * @return JsonResponse
     */
    public function markAsMemorized(Request $request, QuranVerse $verse): JsonResponse
    {
        [$course, $errorResponse] = $this->resolveEnrollment($request, $verse);
        if ($errorResponse) {
            return $errorResponse;
        }

        // --- Déverrouillage progressif : vérifier le verset précédent ---
        if ($verse->verse_number > 1) {
            $previousVerse = QuranVerse::where('surah_id', $verse->surah_id)
                ->where('verse_number', $verse->verse_number - 1)
                ->first();

            $isPreviousMemorized = $previousVerse
                ? QuranVerseProgress::where('user_id', $request->user()->id)
                    ->where('verse_id', $previousVerse->id)
                    ->where('is_memorized', true)
                    ->exists()
                : true;

            if (!$isPreviousMemorized) {
                return $this->error('Vous devez mémoriser le verset précédent avant de continuer.', 403);
            }
        }

        $progress = $this->getOrCreateProgress($request->user()->id, $verse, $course);
        $progress->markAsMemorized();
        $progress->load(['verse', 'surah', 'course']);

        return $this->success(
            new QuranVerseProgressResource($progress),
            'Verset marqué comme mémorisé. Excellent travail !'
        );
    }

    /**
     * Marquer un verset comme récité.
     *
     * Algorithme :
     * 1. Vérifier l'inscription via resolveEnrollment()
     * 2. Créer ou récupérer la progression
     * 3. Incrémenter le compteur de tentatives (attempts += 1)
     *    → Si c'est la première tentative, enregistrer started_at
     * 4. Mettre à jour is_recited = true et completed_at = now()
     * 5. Retourner la progression
     *
     * @param  Request    $request
     * @param  QuranVerse $verse
     * @return JsonResponse
     */
    public function markAsRecited(Request $request, QuranVerse $verse): JsonResponse
    {
        [$course, $errorResponse] = $this->resolveEnrollment($request, $verse);
        if ($errorResponse) {
            return $errorResponse;
        }

        $progress = $this->getOrCreateProgress($request->user()->id, $verse, $course);
        $progress->incrementAttempts();
        $progress->markAsRecited();
        $progress->load(['verse', 'surah', 'course']);

        return $this->success(
            new QuranVerseProgressResource($progress),
            'Verset récité avec succès ! Bravo !'
        );
    }

    /**
     * Statistiques de mémorisation pour un cours Coran.
     *
     * Algorithme :
     * 1. Compter le nombre total de versets dans la sourate liée au cours
     *    total_versets = COUNT(*) FROM quran_verses WHERE surah_id = course.surah_id
     * 2. Compter les versets mémorisés par l'utilisateur pour ce cours
     *    memorises = COUNT(*) FROM quran_verse_progress
     *               WHERE user_id = ? AND course_id = ? AND is_memorized = true
     * 3. Compter les versets récités
     * 4. Calculer le pourcentage de progression :
     *    pourcentage = (memorises / total_versets) × 100
     *    Cas limite : si total_versets = 0, pourcentage = 0 (éviter division par zéro)
     *
     * @param  Request $request
     * @param  Course  $course
     * @return JsonResponse
     */
    public function getStats(Request $request, Course $course): JsonResponse
    {
        $userId      = $request->user()->id;
        $totalVerses = QuranVerse::where('surah_id', $course->surah_id)->count();

        $memorizedCount = QuranVerseProgress::where('user_id', $userId)
            ->where('course_id', $course->id)
            ->where('is_memorized', true)
            ->count();

        $recitedCount = QuranVerseProgress::where('user_id', $userId)
            ->where('course_id', $course->id)
            ->where('is_recited', true)
            ->count();

        $percentage = $totalVerses > 0
            ? (int) round(($memorizedCount / $totalVerses) * 100)
            : 0;

        return $this->success([
            'total_verses'        => $totalVerses,
            'memorized_verses'    => $memorizedCount,
            'recited_verses'      => $recitedCount,
            'progress_percentage' => $percentage,
        ]);
    }

    // -------------------------------------------------------------------------
    // Méthodes privées
    // -------------------------------------------------------------------------

    /**
     * Trouver le cours lié à un verset et vérifier l'inscription de l'utilisateur.
     *
     * Algorithme :
     * 1. Rechercher le cours dont surah_id correspond à celui du verset
     *    → Si aucun cours trouvé → retourner une erreur 404
     * 2. Vérifier que l'utilisateur a une inscription active sur ce cours
     *    → Si non inscrit → retourner une erreur 403
     * 3. Retourner [course, null] si tout est valide
     *
     * @param  Request    $request
     * @param  QuranVerse $verse
     * @return array{0: Course|null, 1: JsonResponse|null}
     */
    private function resolveEnrollment(Request $request, QuranVerse $verse): array
    {
        $user   = $request->user();
        $course = Course::where('surah_id', $verse->surah_id)->first();

        if (!$course) {
            return [null, $this->error('Cours non trouvé pour cette sourate.', 404)];
        }

        $isEnrolled = $user->enrollments()
            ->where('course_id', $course->id)
            ->where('status', 'active')
            ->exists();

        if (!$isEnrolled) {
            return [null, $this->error('Vous devez être inscrit au cours pour suivre votre progression.', 403)];
        }

        return [$course, null];
    }

    /**
     * Obtenir ou créer une entrée de progression pour un verset.
     *
     * Si aucun enregistrement n'existe pour ce couple (user_id, verse_id),
     * un nouvel enregistrement est créé avec started_at = maintenant.
     *
     * @param  int        $userId
     * @param  QuranVerse $verse
     * @param  Course     $course
     * @return QuranVerseProgress
     */
    private function getOrCreateProgress(int $userId, QuranVerse $verse, Course $course): QuranVerseProgress
    {
        return QuranVerseProgress::firstOrCreate(
            ['user_id' => $userId, 'verse_id' => $verse->id],
            ['surah_id' => $verse->surah_id, 'course_id' => $course->id, 'started_at' => now()]
        );
    }
}
