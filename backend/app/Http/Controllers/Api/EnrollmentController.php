<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Enrollment\StoreEnrollmentRequest;
use App\Http\Requests\Enrollment\UpdateEnrollmentRequest;
use App\Http\Resources\EnrollmentResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Surah;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * EnrollmentController — Gestion des inscriptions aux cours.
 *
 * Responsabilités :
 * - Inscrire un étudiant à un cours existant (via course_id)
 * - Inscrire un étudiant à une sourate (crée le cours automatiquement si inexistant)
 * - Lister / afficher / modifier / annuler des inscriptions
 *
 * Règles d'accès (via EnrollmentPolicy pour show/update/destroy) :
 * - store  : étudiants uniquement
 * - index  : étudiants (leurs propres inscriptions) / admin+teacher (toutes)
 * - show   : propriétaire ou admin
 * - update : admin uniquement
 * - destroy: propriétaire ou admin
 */
class EnrollmentController extends Controller
{
    use ApiResponseTrait;

    /**
     * Lister les inscriptions avec filtres.
     *
     * Algorithme :
     * 1. Si l'utilisateur est étudiant → filtrer automatiquement par son user_id
     *    (un étudiant ne voit jamais les inscriptions des autres)
     * 2. Sinon (admin/teacher), appliquer les filtres optionnels :
     *    - user_id  → inscriptions d'un étudiant spécifique
     *    - course_id → inscriptions à un cours spécifique
     *    - status   → filtrer par statut (active, completed, cancelled)
     * 3. Retourner la collection avec les relations user et course chargées
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $user  = $request->user();
        $query = Enrollment::with(['user', 'course']);

        if ($user->isStudent()) {
            $query->where('user_id', $user->id);
        } elseif ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->filled('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->success(EnrollmentResource::collection($query->get()));
    }

    /**
     * Inscrire un étudiant à un cours.
     *
     * Algorithme :
     * 1. Vérifier que l'utilisateur est un étudiant (seul rôle autorisé)
     * 2. Résoudre le cours cible :
     *    a. Si un objet Course est fourni via la route → l'utiliser directement
     *    b. Sinon, si surah_id est dans le body → trouver ou créer le cours Coran
     *    c. Sinon → erreur 404
     * 3. Vérifier que le cours est publié
     * 4. Vérifier que l'étudiant n'est pas déjà inscrit (unicité user_id + course_id)
     * 5. Créer l'inscription avec statut « active » et date d'inscription
     * 6. Incrémenter le compteur students_count du cours
     * 7. Retourner l'inscription créée
     *
     * @param  StoreEnrollmentRequest $request
     * @param  Course|null            $course  Fourni via route model binding (optionnel)
     * @return JsonResponse  201 si OK, 403/404/409 si erreur métier
     */
    public function store(StoreEnrollmentRequest $request, ?Course $course = null): JsonResponse
    {
        $user = $request->user();
        $course = $this->resolveCourse($request, $course);

        $this->ensureCanEnroll($user, $course);

        $enrollment = Enrollment::create([
            'user_id'     => $user->id,
            'course_id'   => $course->id,
            'status'      => 'active',
            'enrolled_at' => now(),
        ]);

        $course->increment('students_count');
        $enrollment->load(['user', 'course']);

        return $this->success(new EnrollmentResource($enrollment), 'Inscription au cours réussie.', 201);
    }

    /**
     * Vérifier toutes les conditions d'inscription. Lance une exception HTTP en cas d'échec.
     */
    private function ensureCanEnroll(User $user, ?Course $course): void
    {
        abort_unless($user->isStudent(), 403, "Seuls les étudiants peuvent s'inscrire à un cours.");
        abort_unless($course !== null, 404, 'Cours non trouvé.');
        abort_unless($course->is_published, 404, "Ce cours n'est pas encore disponible.");
        abort_unless(!$this->isAlreadyEnrolled($user->id, $course->id), 409, 'Vous êtes déjà inscrit à ce cours.');
    }

    /**
     * Afficher une inscription.
     *
     * @param  Enrollment $enrollment
     * @return JsonResponse
     */
    public function show(Enrollment $enrollment): JsonResponse
    {
        $this->authorize('view', $enrollment);

        return $this->success(new EnrollmentResource($enrollment->load(['user', 'course'])));
    }

    /**
     * Mettre à jour le statut d'une inscription.
     *
     * Algorithme :
     * 1. Vérifier les droits via EnrollmentPolicy (admin requis)
     * 2. Si le nouveau statut est « completed » → enregistrer la date de complétion
     *    Sinon → mettre completed_at à null
     *
     * @param  UpdateEnrollmentRequest $request
     * @param  Enrollment              $enrollment
     * @return JsonResponse
     */
    public function update(UpdateEnrollmentRequest $request, Enrollment $enrollment): JsonResponse
    {
        $this->authorize('update', $enrollment);

        $status = $request->validated()['status'];

        $enrollment->update([
            'status'       => $status,
            'completed_at' => $status === 'completed' ? now() : null,
        ]);

        return $this->success(
            new EnrollmentResource($enrollment->load(['user', 'course'])),
            "Statut de l'inscription mis à jour."
        );
    }

    /**
     * Annuler (supprimer) une inscription.
     *
     * Algorithme :
     * 1. Vérifier les droits via EnrollmentPolicy (propriétaire ou admin)
     * 2. Décrémenter le compteur students_count du cours associé
     * 3. Supprimer l'enregistrement d'inscription
     *
     * @param  Request    $request
     * @param  Enrollment $enrollment
     * @return JsonResponse
     */
    public function destroy(Request $request, Enrollment $enrollment): JsonResponse
    {
        $this->authorize('delete', $enrollment);

        $enrollment->course->decrement('students_count');
        $enrollment->delete();

        return $this->success(null, 'Inscription annulée avec succès.');
    }

    // -------------------------------------------------------------------------
    // Méthodes privées
    // -------------------------------------------------------------------------

    /**
     * Résoudre le cours cible pour l'inscription.
     *
     * @param  StoreEnrollmentRequest $request
     * @param  Course|null            $course
     * @return Course|null
     */
    private function resolveCourse(StoreEnrollmentRequest $request, ?Course $course): ?Course
    {
        if ($course) {
            return $course;
        }

        if ($request->filled('surah_id')) {
            return $this->findOrCreateCourseForSurah(
                $request->surah_id,
                $request->user()->id
            );
        }

        return null;
    }

    /**
     * Vérifier si un utilisateur est déjà inscrit à un cours.
     *
     * @param  int $userId
     * @param  int $courseId
     * @return bool
     */
    private function isAlreadyEnrolled(int $userId, int $courseId): bool
    {
        return Enrollment::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->exists();
    }

    /**
     * Trouver ou créer un cours pour une sourate donnée.
     *
     * Algorithme :
     * 1. Chercher un cours existant lié à cette surah_id
     *    → Si trouvé, le retourner directement
     * 2. Charger la sourate et la catégorie « Al Quran » / « Apprentissage du Coran »
     *    → Si l'un des deux est introuvable, retourner null
     * 3. Construire la description en français à partir des métadonnées de la sourate
     * 4. Trouver un instructeur (admin de préférence, sinon l'utilisateur courant)
     * 5. Créer le cours avec les valeurs par défaut et le retourner
     *
     * @param  int $surahId
     * @param  int $fallbackInstructorId
     * @return Course|null
     */
    private function findOrCreateCourseForSurah(int $surahId, int $fallbackInstructorId): ?Course
    {
        $existing = Course::where('surah_id', $surahId)->first();
        if ($existing) {
            return $existing;
        }

        $surah = Surah::find($surahId);
        $category = Category::where('slug', 'al-quran')
            ->orWhere('slug', 'apprentissage-du-coran')
            ->orWhere('name', 'Al Quran')
            ->orWhere('name', 'Apprentissage du Coran')
            ->first();

        if (!$surah || !$category) {
            return null;
        }

        $surahType  = $surah->type === 'meccan' ? 'mecquoise' : 'médinoise';
        $versesWord = $surah->total_verses > 1 ? 'versets' : 'verset';
        $description = sprintf(
            'Apprenez et mémorisez la sourate %s (%s). Cette sourate %s contient %d %s.',
            $surah->transliteration,
            $surah->translation,
            $surahType,
            $surah->total_verses,
            $versesWord
        );

        $instructorId = User::where('role', 'admin')->value('id') ?? $fallbackInstructorId;

        return Course::create([
            'title'         => "Sourate {$surah->number}: {$surah->transliteration}",
            'slug'          => Str::slug("sourate-{$surah->number}-{$surah->transliteration}"),
            'description'   => $description,
            'category_id'   => $category->id,
            'instructor_id' => $instructorId,
            'surah_id'      => $surah->id,
            'level'         => 'Débutant',
            'lessons_count' => 0,
            'is_published'  => true,
            'featured'      => false,
        ]);
    }
}
