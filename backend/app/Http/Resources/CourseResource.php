<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * CourseResource — Transformation des données de cours pour l'API
 *
 * Expose les informations d'un cours avec ses relations optionnelles.
 *
 * Relations conditionnelles (chargées avec whenLoaded) :
 * - instructor : informations du professeur
 * - category : catégorie du cours
 * - surah : sourate liée (pour cours Coran)
 * - lessons : liste des leçons
 *
 * Le champ lessons_count utilise la valeur stockée en base,
 * ou compte les leçons chargées si disponibles.
 */
class CourseResource extends JsonResource
{
    /**
     * Transformer la ressource en tableau.
     */
    public function toArray(Request $request): array
    {
        return [
            // Identifiants
            'id'            => $this->id,
            'title'         => $this->title,
            'slug'          => $this->slug,
            'description'   => $this->description,

            // Clés étrangères (utiles pour les formulaires frontend)
            'category_id'   => $this->category_id,
            'surah_id'      => $this->surah_id,
            'instructor_id' => $this->instructor_id,

            // Relations (chargées conditionnellement)
            'instructor' => new UserResource($this->whenLoaded('instructor')),
            'category'   => new CategoryResource($this->whenLoaded('category')),
            'surah'      => $this->whenLoadedSurah(),
            'lessons'    => LessonResource::collection($this->whenLoaded('lessons')),

            // Métadonnées du cours
            'level'          => $this->level,
            'thumbnail'      => $this->thumbnail,
            'duration'       => $this->duration,
            'lessons_count'  => $this->getLessonsCount(),
            'price'          => $this->price,
            'rating'         => $this->rating,
            'students_count' => $this->students_count,
            'featured'       => $this->featured,
            'is_published'   => $this->is_published,

            // Dates
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }

    /**
     * Retourner la sourate si elle est chargée et que le cours en a une.
     */
    private function whenLoadedSurah()
    {
        if (!$this->surah_id || !$this->relationLoaded('surah')) {
            return null;
        }

        return new SurahResource($this->surah);
    }

    /**
     * Obtenir le nombre de leçons (depuis la BDD ou les relations chargées).
     */
    private function getLessonsCount(): int
    {
        // Utiliser la valeur stockée en base si disponible
        if ($this->lessons_count !== null) {
            return $this->lessons_count;
        }

        // Sinon, compter les leçons chargées
        if ($this->relationLoaded('lessons')) {
            return $this->lessons->count();
        }

        return 0;
    }
}
