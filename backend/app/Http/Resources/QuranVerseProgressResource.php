<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuranVerseProgressResource extends JsonResource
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
            'user_id' => $this->user_id,
            'verse_id' => $this->verse_id,
            'surah_id' => $this->surah_id,
            'course_id' => $this->course_id,
            'is_memorized' => $this->is_memorized,
            'is_recited' => $this->is_recited,
            'attempts' => $this->attempts,
            'started_at' => $this->started_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'verse' => $this->whenLoaded('verse', function () {
                return new QuranVerseResource($this->verse);
            }),
            'surah' => $this->whenLoaded('surah', function () {
                return new SurahResource($this->surah);
            }),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
