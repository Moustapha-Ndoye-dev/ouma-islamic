<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * LessonResource — Transformation des données de leçon pour l'API
 *
 * Expose les informations d'une leçon avec ses versets optionnels.
 *
 * Les versets sont transformés inline (pas de VerseResource séparé)
 * car ils ont une structure simple et sont toujours utilisés
 * dans le contexte d'une leçon.
 */
class LessonResource extends JsonResource
{
    /**
     * Transformer la ressource en tableau.
     */
    public function toArray(Request $request): array
    {
        return [
            // Identifiants
            'id'        => $this->id,
            'course_id' => $this->course_id,
            'title'     => $this->title,
            'slug'      => $this->slug,

            // Contenu
            'description' => $this->description,
            'content'     => $this->content,
            'video_url'   => $this->video_url,
            'duration'    => $this->duration,

            // Organisation
            'order'     => $this->order,
            'is_locked' => $this->is_locked,

            // Versets associés (transformation inline)
            'verses' => $this->whenLoaded('verses', fn() => $this->transformVerses()),

            // Dates
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }

    /**
     * Transformer les versets de la leçon.
     *
     * Structure simplifiée pour l'affichage dans le frontend.
     */
    private function transformVerses(): array
    {
        return $this->verses->map(fn($verse) => [
            'id'           => $verse->id,
            'arabic'       => $verse->arabic,
            'translation'  => $verse->translation,
            'verse_number' => $verse->verse_number,
            'order'        => $verse->order,
        ])->toArray();
    }
}
