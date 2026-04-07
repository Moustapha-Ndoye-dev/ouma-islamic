<?php

namespace App\Services;

use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\User;

/**
 * LessonProgressService - Logique metier du suivi de progression des lecons.
 *
 * Ce service centralise toute la logique liee au suivi
 * de la progression des etudiants sur les lecons.
 *
 * Responsabilites :
 * - Creation/recuperation des enregistrements de progression (firstOrCreate)
 * - Mise a jour du pourcentage de progression (0-100)
 * - Marquage des lecons comme terminees
 * - Calcul du pourcentage de completion d'un cours entier
 *
 * Utilisation :
 *   $service = app(LessonProgressService::class);
 *   $progress = $service->getOrCreateProgress($user, $lesson);
 *   $service->updateProgress($user, $lesson, 75);
 *   $service->markAsCompleted($user, $lesson);
 *   $pct = $service->getCourseCompletionPercentage($user, $courseId);
 */
class LessonProgressService
{
    /**
     * Recuperer ou creer la progression d'un utilisateur sur une lecon.
     *
     * Algorithme :
     * 1. Chercher un enregistrement existant par (user_id, lesson_id)
     * 2. Si aucun n'existe -> creer avec :
     *    - course_id = lecon.course_id (denormalisee pour requetes rapides)
     *    - is_completed = false
     *    - progress_percentage = 0
     *    - started_at = maintenant
     *
     * @param  User   $user
     * @param  Lesson $lesson
     * @return LessonProgress
     */
    public function getOrCreateProgress(User $user, Lesson $lesson): LessonProgress
    {
        return LessonProgress::firstOrCreate(
            [
                'user_id'   => $user->id,
                'lesson_id' => $lesson->id,
            ],
            [
                'course_id'           => $lesson->course_id,
                'is_completed'        => false,
                'progress_percentage' => 0,
                'started_at'          => now(),
            ]
        );
    }

    /**
     * Mettre a jour le pourcentage de progression.
     *
     * Algorithme :
     * 1. Obtenir ou creer la progression
     * 2. Appeler la methode du modele updateProgress($percentage)
     *    Le modele gere le clamp entre 0 et 100 et le marquage
     *    automatique comme complete si percentage = 100
     * 3. Retourner la progression rafraichie
     *
     * @param  User   $user
     * @param  Lesson $lesson
     * @param  int    $percentage  Valeur entre 0 et 100
     * @return LessonProgress
     */
    public function updateProgress(User $user, Lesson $lesson, int $percentage): LessonProgress
    {
        $progress = $this->getOrCreateProgress($user, $lesson);
        $progress->updateProgress($percentage);

        return $progress->fresh();
    }

    /**
     * Marquer une lecon comme terminee.
     *
     * Algorithme :
     * 1. Obtenir ou creer la progression
     * 2. Appeler markAsCompleted() sur le modele :
     *    - progress_percentage = 100
     *    - is_completed = true
     *    - completed_at = now()
     *
     * @param  User   $user
     * @param  Lesson $lesson
     * @return LessonProgress
     */
    public function markAsCompleted(User $user, Lesson $lesson): LessonProgress
    {
        $progress = $this->getOrCreateProgress($user, $lesson);
        $progress->markAsCompleted();

        return $progress->fresh();
    }

    /**
     * Calculer le pourcentage de completion d'un cours.
     *
     * Algorithme :
     * 1. total_lecons = COUNT(*) FROM lessons WHERE course_id = ?
     * 2. Si total_lecons = 0 -> retourner 0 (eviter division par zero)
     * 3. lecons_terminees = COUNT(*) FROM lesson_progress
     *    WHERE user_id = ? AND course_id = ? AND is_completed = true
     * 4. pourcentage = round((lecons_terminees / total_lecons) * 100, 2)
     *
     * @param  User $user
     * @param  int  $courseId
     * @return float  Pourcentage entre 0.00 et 100.00
     */
    public function getCourseCompletionPercentage(User $user, int $courseId): float
    {
        $totalLessons = Lesson::where('course_id', $courseId)->count();

        if ($totalLessons === 0) {
            return 0;
        }

        $completedLessons = LessonProgress::where('user_id', $user->id)
            ->where('course_id', $courseId)
            ->where('is_completed', true)
            ->count();

        return round(($completedLessons / $totalLessons) * 100, 2);
    }
}
