<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;

/**
 * CategoryPolicy — Règles d'autorisation pour les catégories.
 *
 * Seuls les administrateurs peuvent créer, modifier ou supprimer une catégorie.
 * La lecture est publique.
 */
class CategoryPolicy
{
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Category $category): bool
    {
        return $user->isAdmin() && $category->exists;
    }

    public function delete(User $user, Category $category): bool
    {
        return $user->isAdmin() && $category->exists;
    }
}
