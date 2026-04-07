<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * UserResource — Transformation des données utilisateur pour l'API
 *
 * Expose les informations de l'utilisateur de manière sécurisée.
 * Le mot de passe et le remember_token ne sont jamais inclus.
 *
 * Champs retournés :
 * - Identité : id, first_name, last_name, full_name, email
 * - Profil : role, avatar, is_active, verses_per_session
 * - Dates : email_verified_at, created_at, updated_at (format ISO8601)
 */
class UserResource extends JsonResource
{
    /**
     * Transformer la ressource en tableau.
     */
    public function toArray(Request $request): array
    {
        return [
            // Identité
            'id'         => $this->id,
            'first_name' => $this->first_name,
            'last_name'  => $this->last_name,
            'full_name'  => $this->full_name,
            'email'      => $this->email,

            // Profil
            'role'               => $this->role,
            'avatar'             => $this->avatar,
            'is_active'          => $this->is_active,
            'verses_per_session' => $this->verses_per_session,

            // Dates (format ISO8601 pour compatibilité JavaScript)
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'created_at'        => $this->created_at?->toIso8601String(),
            'updated_at'        => $this->updated_at?->toIso8601String(),
        ];
    }
}
