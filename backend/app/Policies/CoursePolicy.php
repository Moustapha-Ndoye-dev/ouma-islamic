<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

/**
 * CoursePolicy — Règles d'autorisation pour les opérations sur les cours.
 *
 * Algorithme de décision pour chaque action :
 *   create  → l'utilisateur doit être admin ou teacher
 *   update  → admin, ou teacher propriétaire du cours (instructor_id)
 *   delete  → admin uniquement
 *   viewAny / view → tout le monde
 */
class CoursePolicy
{
    public function viewAny(?User $user): bool
    {
        return $user === null || $user->exists;
    }

    public function view(?User $user, Course $course): bool
    {
        return ($user === null || $user->exists) && $course->exists;
    }

    /**
     * Seuls les admins et teachers peuvent créer un cours.
     */
    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isTeacher();
    }

    /**
     * Un admin peut modifier tout cours.
     * Un teacher ne peut modifier que ses propres cours.
     */
    public function update(User $user, Course $course): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $user->isTeacher() && $course->instructor_id === $user->id;
    }

    /**
     * Seul un admin peut supprimer un cours.
     */
    public function delete(User $user, Course $course): bool
    {
        return $user->isAdmin() && $course->exists;
    }
}
