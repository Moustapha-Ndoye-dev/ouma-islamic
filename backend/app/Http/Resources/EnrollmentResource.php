<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * EnrollmentResource — Transformation des données d'inscription pour l'API
 *
 * Expose les informations d'une inscription avec l'utilisateur et le cours optionnels.
 *
 * Relations conditionnelles :
 * - user : informations de l'étudiant
 * - course : informations du cours (utilise CourseResource)
 */
class EnrollmentResource extends JsonResource
{
    /**
     * Transformer la ressource en tableau.
     */
    public function toArray(Request $request): array
    {
        return [
            // Identifiants
            'id'        => $this->id,
            'user_id'   => $this->user_id,
            'course_id' => $this->course_id,

            // Relations
            'user'   => new UserResource($this->whenLoaded('user')),
            'course' => new CourseResource($this->whenLoaded('course')),

            // Statut
            'status' => $this->status,

            // Dates importantes
            'enrolled_at'  => $this->enrolled_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),

            // Métadonnées
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
