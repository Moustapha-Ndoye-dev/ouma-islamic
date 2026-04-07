<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LessonProgress\StoreLessonProgressRequest;
use App\Http\Requests\LessonProgress\UpdateLessonProgressRequest;
use App\Http\Resources\LessonProgressResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Services\LessonProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * LessonProgressController — Suivi de la progression des étudiants sur les leçons.
 *
 * Responsabilités :
 * - Lister les progressions (avec filtres par utilisateur, cours, leçon, statut)
 * - Créer ou mettre à jour une progression
 * - Marquer une leçon comme complétée
 * - Calculer le pourcentage de complétion d'un cours
 *
 * Règles d'accès :
 * - Les étudiants ne voient/modifient que leur propre progression
 * - Les admins et teachers ont accès à toutes les progressions
 */
class LessonProgressController extends Controller
{
    use ApiResponseTrait;

    protected LessonProgressService $progressService;

    public function __construct(LessonProgressService $progressService)
    {
        $this->progressService = $progressService;
    }

    /**
     * Lister les progressions avec filtres.
     *
     * Algorithme :
     * 1. Si l'utilisateur est étudiant → filtrer par son user_id
     * 2. Appliquer les filtres optionnels : user_id, course_id, lesson_id, is_completed
     * 3. Charger les relations (user, lesson, course)
     * 4. Trier par date de dernière mise à jour (décroissant)
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = LessonProgress::with(['user', 'lesson', 'course']);

        if ($request->user()->isStudent()) {
            $query->where('user_id', $request->user()->id);
        } elseif ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->has('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        if ($request->has('lesson_id')) {
            $query->where('lesson_id', $request->lesson_id);
        }

        if ($request->has('is_completed')) {
            $query->where('is_completed', $request->boolean('is_completed'));
        }

        $progress = $query->orderBy('updated_at', 'desc')->get();

        return $this->success(LessonProgressResource::collection($progress));
    }

    /**
     * Créer ou récupérer une progression et optionnellement la mettre à jour.
     *
     * Algorithme :
     * 1. Charger la leçon et vérifier l'inscription active au cours parent
     * 2. Utiliser le service pour obtenir ou créer la progression (firstOrCreate)
     * 3. Si progress_percentage est fourni → mettre à jour le pourcentage
     * 4. Si mark_completed est true → marquer la leçon comme complétée
     * 5. Retourner la progression avec ses relations
     *
     * @param  StoreLessonProgressRequest $request
     * @return JsonResponse  201 si créée
     */
    public function store(StoreLessonProgressRequest $request): JsonResponse
    {
        try {
            $lesson = Lesson::findOrFail($request->lesson_id);
            $user   = $request->user();

            $enrollment = $user->enrollments()
                ->where('course_id', $lesson->course_id)
                ->where('status', 'active')
                ->first();

            if (!$enrollment && !$user->isAdmin()) {
                return $this->error('Vous devez être inscrit au cours pour suivre votre progression.', 403);
            }

            $progress = $this->progressService->getOrCreateProgress($user, $lesson);

            if ($request->has('progress_percentage')) {
                $this->progressService->updateProgress($user, $lesson, $request->progress_percentage);
                $progress->refresh();
            }

            if ($request->boolean('mark_completed')) {
                $this->progressService->markAsCompleted($user, $lesson);
                $progress->refresh();
            }

            $progress->load(['user', 'lesson', 'course']);

            return $this->success(new LessonProgressResource($progress), 'Progression enregistrée avec succès.', 201);
        } catch (\Throwable $e) {
            return $this->serverError($e, "Erreur lors de l'enregistrement de la progression.");
        }
    }

    /**
     * Afficher une progression.
     *
     * Algorithme :
     * 1. Si l'utilisateur est étudiant et que la progression n'est pas la sienne → 403
     * 2. Charger les relations et retourner
     *
     * @param  Request        $request
     * @param  LessonProgress $lessonProgress
     * @return JsonResponse
     */
    public function show(Request $request, LessonProgress $lessonProgress): JsonResponse
    {
        if ($request->user()->isStudent() && $lessonProgress->user_id !== $request->user()->id) {
            return $this->error('Accès non autorisé.', 403);
        }

        $lessonProgress->load(['user', 'lesson', 'course']);

        return $this->success(new LessonProgressResource($lessonProgress));
    }

    /**
     * Mettre à jour une progression existante.
     *
     * Algorithme :
     * 1. Vérifier les droits (propriétaire ou admin/teacher)
     * 2. Si progress_percentage est fourni → mettre à jour via le service
     * 3. Si mark_completed → marquer comme complétée via le service
     * 4. Si mark_incomplete → remettre is_completed à false et completed_at à null
     *
     * @param  UpdateLessonProgressRequest $request
     * @param  LessonProgress             $lessonProgress
     * @return JsonResponse
     */
    public function update(UpdateLessonProgressRequest $request, LessonProgress $lessonProgress): JsonResponse
    {
        try {
            if ($request->user()->isStudent() && $lessonProgress->user_id !== $request->user()->id) {
                return $this->error("Vous n'êtes pas autorisé à modifier cette progression.", 403);
            }

            $data = $request->validated();

            if (isset($data['progress_percentage'])) {
                $this->progressService->updateProgress(
                    $lessonProgress->user,
                    $lessonProgress->lesson,
                    $data['progress_percentage']
                );
            }

            if ($request->boolean('mark_completed')) {
                $this->progressService->markAsCompleted(
                    $lessonProgress->user,
                    $lessonProgress->lesson
                );
            }

            if ($request->boolean('mark_incomplete')) {
                $lessonProgress->update([
                    'is_completed'        => false,
                    'progress_percentage' => $data['progress_percentage'] ?? $lessonProgress->progress_percentage,
                    'completed_at'        => null,
                ]);
            }

            $lessonProgress->refresh();
            $lessonProgress->load(['user', 'lesson', 'course']);

            return $this->success(new LessonProgressResource($lessonProgress), 'Progression mise à jour avec succès.');
        } catch (\Throwable $e) {
            return $this->serverError($e, 'Erreur lors de la mise à jour de la progression.');
        }
    }

    /**
     * Marquer une leçon comme complétée.
     *
     * Algorithme :
     * 1. Vérifier que l'utilisateur est propriétaire ou admin/teacher
     * 2. Appeler le service pour marquer comme complétée (progress_percentage = 100, completed_at = now)
     *
     * @param  Request        $request
     * @param  LessonProgress $lessonProgress
     * @return JsonResponse
     */
    public function markCompleted(Request $request, LessonProgress $lessonProgress): JsonResponse
    {
        try {
            if ($request->user()->isStudent() && $lessonProgress->user_id !== $request->user()->id) {
                return $this->error("Vous n'êtes pas autorisé à modifier cette progression.", 403);
            }

            $this->progressService->markAsCompleted(
                $lessonProgress->user,
                $lessonProgress->lesson
            );

            $lessonProgress->refresh();
            $lessonProgress->load(['user', 'lesson', 'course']);

            return $this->success(new LessonProgressResource($lessonProgress), 'Leçon marquée comme complétée.');
        } catch (\Throwable $e) {
            return $this->serverError($e, 'Erreur lors de la mise à jour de la progression.');
        }
    }

    /**
     * Obtenir le pourcentage de complétion d'un cours.
     *
     * Algorithme (délégué au LessonProgressService) :
     * 1. Compter le nombre total de leçons dans le cours
     * 2. Compter les leçons complétées par l'utilisateur
     * 3. Calculer : pourcentage = (completées / total) × 100
     *
     * @param  Request $request
     * @param  int     $courseId
     * @return JsonResponse
     */
    public function getCourseCompletion(Request $request, int $courseId): JsonResponse
    {
        try {
            $percentage = $this->progressService->getCourseCompletionPercentage(
                $request->user(),
                $courseId
            );

            return $this->success([
                'course_id'             => $courseId,
                'completion_percentage' => $percentage,
            ]);
        } catch (\Throwable $e) {
            return $this->serverError($e, 'Erreur lors du calcul de la progression.');
        }
    }
}
