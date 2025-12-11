<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * CourseResource
 * 
 * Transformation des données de cours pour l'API
 */
class CourseResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'instructor' => new UserResource($this->whenLoaded('instructor')),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'level' => $this->level,
            'thumbnail' => $this->thumbnail,
            'duration' => $this->duration,
            'lessons_count' => $this->lessons_count,
            'price' => $this->price,
            'rating' => $this->rating,
            'students_count' => $this->students_count,
            'featured' => $this->featured,
            'is_published' => $this->is_published,
            'lessons' => LessonResource::collection($this->whenLoaded('lessons')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
