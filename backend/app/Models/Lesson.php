<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Lesson Model
 * 
 * Représente une leçon dans un cours
 * 
 * @property int $id
 * @property int $course_id
 * @property string $title
 * @property string|null $slug
 * @property string $description
 * @property string|null $content
 * @property string|null $video_url
 * @property string|null $audio_url
 * @property string|null $duration
 * @property int $order
 * @property bool $is_locked
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 */
class Lesson extends Model
{
    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'course_id',
        'title',
        'slug',
        'description',
        'content',
        'video_url',
        'audio_url',
        'duration',
        'order',
        'is_locked',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'is_locked' => 'boolean',
        ];
    }

    /**
     * Get the course that owns this lesson.
     *
     * @return BelongsTo
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    /**
     * Get the verses for this lesson.
     *
     * @return HasMany
     */
    public function verses(): HasMany
    {
        return $this->hasMany(Verse::class)->orderBy('order');
    }

    /**
     * Get the progress records for this lesson.
     *
     * @return HasMany
     */
    public function progress(): HasMany
    {
        return $this->hasMany(LessonProgress::class);
    }

    /**
     * Scope a query to only include unlocked lessons.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeUnlocked($query)
    {
        return $query->where('is_locked', false);
    }
}
