<?php

namespace App\Policies;

use App\Models\Enrollment;
use App\Models\User;

/**
 * EnrollmentPolicy — Règles d'autorisation pour les inscriptions.
 *
 * Algorithme :
 *   view   → le propriétaire de l'inscription ou un admin
 *   update → admin uniquement (changement de statut)
 *   delete → le propriétaire ou un admin
 */
class EnrollmentPolicy
{
    /**
     * L'utilisateur peut voir cette inscription s'il en est le propriétaire ou s'il est admin.
     */
    public function view(User $user, Enrollment $enrollment): bool
    {
        return $user->id === $enrollment->user_id || $user->isAdmin();
    }

    /**
     * Seul un admin peut modifier le statut d'une inscription.
     */
    public function update(User $user, Enrollment $enrollment): bool
    {
        return $user->isAdmin() && $enrollment->exists;
    }

    /**
     * Le propriétaire ou un admin peut supprimer (annuler) une inscription.
     */
    public function delete(User $user, Enrollment $enrollment): bool
    {
        return $user->id === $enrollment->user_id || $user->isAdmin();
    }
}
