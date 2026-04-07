<?php

namespace App\Services;

use App\Models\Course;
use App\Models\QuranVerse;
use App\Models\QuranVerseProgress;
use App\Models\User;

/**
 * QuranProgressService - Logique metier de la memorisation du Coran.
 *
 * Ce service centralise toutes les operations liees au suivi
 * de la progression de memorisation des versets coraniques.
 *
 * Responsabilites :
 * - Verifier l'inscription active au cours
 * - Creer/recuperer des enregistrements de progression
 * - Appliquer la regle de deverrouillage sequentiel
 * - Marquer un verset comme memorise ou recite
 * - Calculer les statistiques de memorisation
 */
class QuranProgressService
{
    /**
     * Verifier que l'utilisateur a une inscription active au cours
     * lie a la sourate du verset.
     *
     * Algorithme :
     * 1. Trouver le cours dont surah_id = verset.surah_id
     * 2. Chercher une inscription active (status = 'active') pour ce cours
     * 3. Retourner [course, enrollment] ou null si l'un manque
     *
     * @param  User       $user
     * @param  QuranVerse $verse
     * @return array{course: Course, enrolled: bool}
     */
    public function checkEnrollment(User $user, QuranVerse $verse): array
    {
        $course = Course::where('surah_id', $verse->surah_id)->first();

        if (!$course) {
            return ['course' => null, 'enrolled' => false];
        }

        $isEnrolled = $user->enrollments()
            ->where('course_id', $course->id)
            ->where('status', 'active')
            ->exists();

        return ['course' => $course, 'enrolled' => $isEnrolled];
    }

    /**
     * Verifier si le verset precedent est memorise (deverrouillage sequentiel).
     *
     * Algorithme :
     * 1. Si le verset est le premier (verse_number = 1) -> toujours accessible
     * 2. Sinon, chercher le verset N-1 dans la meme sourate
     * 3. Verifier qu'il existe un enregistrement de progression
     *    pour ce verset avec is_memorized = true
     *
     * @param  User       $user
     * @param  QuranVerse $verse
     * @return bool  true si le verset est accessible
     */
    public function canMemorize(User $user, QuranVerse $verse): bool
    {
        if ($verse->verse_number <= 1) {
            return true;
        }

        $previousVerse = QuranVerse::where('surah_id', $verse->surah_id)
            ->where('verse_number', $verse->verse_number - 1)
            ->first();

        if (!$previousVerse) {
            return true;
        }

        return QuranVerseProgress::where('user_id', $user->id)
            ->where('verse_id', $previousVerse->id)
            ->where('is_memorized', true)
            ->exists();
    }

    /**
     * Obtenir ou creer une entree de progression pour un verset.
     *
     * @param  User       $user
     * @param  QuranVerse $verse
     * @param  Course     $course
     * @return QuranVerseProgress
     */
    public function getOrCreateProgress(User $user, QuranVerse $verse, Course $course): QuranVerseProgress
    {
        return QuranVerseProgress::firstOrCreate(
            ['user_id' => $user->id, 'verse_id' => $verse->id],
            [
                'surah_id'   => $verse->surah_id,
                'course_id'  => $course->id,
                'started_at' => now(),
            ]
        );
    }

    /**
     * Marquer un verset comme memorise.
     *
     * @param  QuranVerseProgress $progress
     * @return QuranVerseProgress
     */
    public function markAsMemorized(QuranVerseProgress $progress): QuranVerseProgress
    {
        $progress->markAsMemorized();
        return $progress->fresh(['verse', 'surah', 'course']);
    }

    /**
     * Marquer un verset comme recite et incrementer les tentatives.
     *
     * @param  QuranVerseProgress $progress
     * @return QuranVerseProgress
     */
    public function markAsRecited(QuranVerseProgress $progress): QuranVerseProgress
    {
        $progress->incrementAttempts();
        $progress->markAsRecited();
        return $progress->fresh(['verse', 'surah', 'course']);
    }

    /**
     * Calculer les statistiques de memorisation pour un cours.
     *
     * Algorithme :
     * 1. Compter le total de versets de la sourate :
     *    total = COUNT(*) FROM quran_verses WHERE surah_id = course.surah_id
     * 2. Compter les memorises par l'utilisateur :
     *    memorises = COUNT(*) FROM quran_verse_progress
     *               WHERE user_id = ? AND course_id = ? AND is_memorized = true
     * 3. Compter les recites
     * 4. pourcentage = total > 0 ? round((memorises / total) * 100) : 0
     *
     * @param  User   $user
     * @param  Course $course
     * @return array{total_verses: int, memorized_verses: int, recited_verses: int, progress_percentage: int}
     */
    public function getStats(User $user, Course $course): array
    {
        $totalVerses = QuranVerse::where('surah_id', $course->surah_id)->count();

        $memorized = QuranVerseProgress::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('is_memorized', true)
            ->count();

        $recited = QuranVerseProgress::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('is_recited', true)
            ->count();

        $percentage = $totalVerses > 0
            ? (int) round(($memorized / $totalVerses) * 100)
            : 0;

        return [
            'total_verses'        => $totalVerses,
            'memorized_verses'    => $memorized,
            'recited_verses'      => $recited,
            'progress_percentage' => $percentage,
        ];
    }
}
