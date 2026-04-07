<?php

namespace App\Policies;

use App\Models\Lesson;
use App\Models\User;

/**
 * LessonPolicy — Règles d'autorisation pour les leçons.
 *
 * Algorithme :
 *   create → admin ou teacher
 *   update → admin, ou teacher propriétaire du cours parent
 *   delete → mêmes règles que update
 */
class LessonPolicy
{
    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isTeacher();
    }

    public function update(User $user, Lesson $lesson): bool
    {
        return $this->canModify($user, $lesson);
    }

    public function delete(User $user, Lesson $lesson): bool
    {
        return $this->canModify($user, $lesson);
    }

    private function canModify(User $user, Lesson $lesson): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $user->isTeacher() && $lesson->course->instructor_id === $user->id;
    }
}
