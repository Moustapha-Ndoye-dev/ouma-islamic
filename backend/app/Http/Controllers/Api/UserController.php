<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/**
 * UserController - Gestion des profils utilisateurs.
 *
 * Responsabilites :
 * - Lister les utilisateurs (admin uniquement, avec pagination et filtres)
 * - Afficher un profil (soi-meme ou admin)
 * - Mettre a jour un profil (donnees personnelles + role/statut pour admin)
 */
class UserController extends Controller
{
    use ApiResponseTrait;


    /**
     * Afficher un utilisateur.
     *
     * @param  Request $request
     * @param  User    $user
     * @return JsonResponse
     */
    public function show(Request $request, User $user): JsonResponse
    {
        if ($user->id !== $request->user()->id && !$request->user()->isAdmin()) {
            return $this->error('Acces non autorise.', 403);
        }

        return $this->success(new UserResource($user));
    }

    /**
     * Mettre a jour un utilisateur.
     *
     * Algorithme :
     * 1. Valider les donnees via UpdateUserRequest
     * 2. Si non admin, retirer role et is_active
     * 3. Hasher le mot de passe si fourni
     * 4. Appliquer les modifications
     *
     * @param  UpdateUserRequest $request
     * @param  User              $user
     * @return JsonResponse
     */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $data = $request->validated();

        if (!$request->user()->isAdmin()) {
            unset($data['role'], $data['is_active']);
        }

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return $this->success(new UserResource($user->fresh()), 'Profil mis a jour avec succes.');
    }
}
