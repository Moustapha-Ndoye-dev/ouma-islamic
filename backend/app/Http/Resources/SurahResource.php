<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SurahResource extends JsonResource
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
            'number' => $this->number,
            'name' => $this->name,
            'transliteration' => $this->transliteration,
            'translation' => $this->translation,
            'type' => $this->type,
            'total_verses' => $this->total_verses,
            'verses' => $this->whenLoaded('verses', function () {
                return QuranVerseResource::collection($this->verses);
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
