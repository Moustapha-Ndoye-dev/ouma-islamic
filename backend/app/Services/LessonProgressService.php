<?php

namespace App\Services;

use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\User;

/**
 * LessonProgressService
 * 
 * Service pour gérer la progression des étudiants sur les leçons
 */
class LessonProgressService
{
    /**
     * Get or create progress for a user on a lesson.
     *
     * @param User $user
     * @param Lesson $lesson
     * @return LessonProgress
     */
    public function getOrCreateProgress(User $user, Lesson $lesson): LessonProgress
    {
        $progress = LessonProgress::where('user_id', $user->id)
            ->where('lesson_id', $lesson->id)
            ->first();

        if (!$progress) {
            $progress = LessonProgress::create([
                'user_id' => $user->id,
                'lesson_id' => $lesson->id,
                'course_id' => $lesson->course_id,
                'is_completed' => false,
                'progress_percentage' => 0,
                'started_at' => now(),
            ]);
        }

        return $progress;
    }

    /**
     * Update progress for a user on a lesson.
     *
     * @param User $user
     * @param Lesson $lesson
     * @param int $percentage
     * @return LessonProgress
     */
    public function updateProgress(User $user, Lesson $lesson, int $percentage): LessonProgress
    {
        $progress = $this->getOrCreateProgress($user, $lesson);
        $progress->updateProgress($percentage);

        return $progress->fresh();
    }

    /**
     * Mark lesson as completed.
     *
     * @param User $user
     * @param Lesson $lesson
     * @return LessonProgress
     */
    public function markAsCompleted(User $user, Lesson $lesson): LessonProgress
    {
        $progress = $this->getOrCreateProgress($user, $lesson);
        $progress->markAsCompleted();

        return $progress->fresh();
    }

    /**
     * Get course completion percentage for a user.
     *
     * @param User $user
     * @param int $courseId
     * @return float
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

