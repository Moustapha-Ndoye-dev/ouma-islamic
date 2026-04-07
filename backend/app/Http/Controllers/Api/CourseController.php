<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Course\StoreCourseRequest;
use App\Http\Requests\Course\UpdateCourseRequest;
use App\Http\Resources\CourseResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\QuranVerse;
use App\Models\QuranVerseProgress;
use App\Services\LessonProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * CourseController — CRUD des cours et démarrage de la progression.
 *
 * Deux types de cours coexistent :
 * 1. Cours classiques — contiennent des leçons ordonnées
 * 2. Cours Coran — liés à une sourate, progression verset par verset
 *
 * Règles d'accès (via CoursePolicy) :
 * - Lecture : tous (cours publiés seulement pour non-admin)
 * - Création : admin ou teacher
 * - Modification : admin, ou teacher propriétaire
 * - Suppression : admin uniquement
 * - Démarrage : étudiant inscrit au cours
 */
class CourseController extends Controller
{
    use ApiResponseTrait;

    /**
     * Lister les cours avec filtres et pagination.
     *
     * Algorithme :
     * 1. Charger les relations instructor, category, surah (eager loading)
     * 2. Si l'utilisateur n'est pas admin → ne montrer que les cours publiés
     * 3. Appliquer les filtres optionnels : category, level, featured, search
     * 4. Paginer les résultats (défaut : 15 par page)
     * 5. Retourner les données avec les métadonnées de pagination
     *
     * @param  Request $request  Paramètres de filtre et pagination
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Course::with(['instructor', 'category', 'surah']);

        if (!$request->user()?->isAdmin()) {
            $query->published();
        }

        $this->applyFilters($query, $request);

        $paginator = $query->paginate($request->get('per_page', 15));

        return $this->paginated($paginator, fn($items) => CourseResource::collection($items));
    }


    /**
     * Afficher un cours avec toutes ses relations.
     *
     * @param  Course $course
     * @return JsonResponse
     */
    public function show(Course $course): JsonResponse
    {
        $course->load(['instructor', 'category', 'surah', 'lessons.verses']);

        return $this->success(new CourseResource($course));
    }


    /**
     * Démarrer un cours et initialiser la progression de l'étudiant.
     *
     * Algorithme :
     * 1. Vérifier que l'utilisateur a une inscription active sur ce cours
     * 2. Déterminer le type de cours :
     *    a. Cours avec leçons → créer une progression sur la première leçon (triée par order)
     *    b. Cours Coran (surah_id présent) → créer une progression sur le premier verset
     * 3. Retourner les identifiants utiles (course_id, lesson_id ou info Coran)
     *
     * @param  Request $request
     * @param  Course  $course
     * @return JsonResponse
     */
    public function start(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();

        $isEnrolled = $user->enrollments()
            ->where('course_id', $course->id)
            ->where('status', 'active')
            ->exists();

        if (!$isEnrolled) {
            return $this->error('Vous devez être inscrit au cours pour le commencer.', 403);
        }

        $firstLesson = Lesson::where('course_id', $course->id)
            ->orderBy('order')
            ->first();

        if ($firstLesson) {
            $progress = app(LessonProgressService::class)->getOrCreateProgress($user, $firstLesson);

            return $this->success([
                'course_id'   => $course->id,
                'lesson_id'   => $firstLesson->id,
                'progress_id' => $progress->id,
            ], 'Cours commencé avec succès.');
        }

        if ($course->surah_id) {
            $this->initQuranProgress($user, $course);
        }

        return $this->success([
            'course_id'   => $course->id,
            'has_lessons' => false,
        ], 'Cours commencé avec succès.');
    }

    // -------------------------------------------------------------------------
    // Méthodes privées
    // -------------------------------------------------------------------------

    /**
     * Appliquer les filtres de recherche sur la requête Eloquent.
     *
     * Filtres supportés :
     * - category / category_id → filtre par clé étrangère category_id
     * - level                  → filtre exact sur le champ level
     * - featured               → active le scope Course::featured()
     * - search                 → recherche LIKE sur title et description
     *
     * @param  \Illuminate\Database\Eloquent\Builder $query
     * @param  Request $request
     */
    private function applyFilters($query, Request $request): void
    {
        if ($request->filled('category') || $request->filled('category_id')) {
            $categoryId = $request->get('category') ?? $request->get('category_id');
            $query->where('category_id', $categoryId);
        }

        if ($request->filled('level')) {
            $query->where('level', $request->level);
        }

        if ($request->has('featured')) {
            $query->featured();
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }
    }

    /**
     * Initialiser la progression Coran sur le premier verset de la sourate.
     *
     * Algorithme :
     * 1. Trouver le premier verset de la sourate (ordonné par verse_number)
     * 2. S'il n'existe pas → ne rien faire (sourate sans versets importés)
     * 3. Créer l'entrée de progression si elle n'existe pas déjà (firstOrCreate)
     *
     * @param  \App\Models\User   $user
     * @param  Course              $course
     */
    private function initQuranProgress($user, Course $course): void
    {
        $firstVerse = QuranVerse::where('surah_id', $course->surah_id)
            ->orderBy('verse_number')
            ->first();

        if (!$firstVerse) {
            return;
        }

        QuranVerseProgress::firstOrCreate(
            ['user_id' => $user->id, 'verse_id' => $firstVerse->id],
            [
                'surah_id'     => $course->surah_id,
                'course_id'    => $course->id,
                'is_memorized' => false,
                'is_recited'   => false,
                'attempts'     => 0,
                'started_at'   => now(),
            ]
        );
    }
}
