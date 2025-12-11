<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Verse Model
 * 
 * Représente un verset coranique associé à une leçon
 * 
 * @property int $id
 * @property int $lesson_id
 * @property string $arabic
 * @property string|null $translation
 * @property string|null $audio_url
 * @property int|null $verse_number
 * @property int $order
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 */
class Verse extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'lesson_id',
        'arabic',
        'translation',
        'audio_url',
        'verse_number',
        'order',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'verse_number' => 'integer',
            'order' => 'integer',
        ];
    }

    /**
     * Get the lesson that owns this verse.
     *
     * @return BelongsTo
     */
    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
