<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * QuranVerseProgress Model
 * 
 * Représente la progression d'un étudiant sur un verset du Coran
 * 
 * @property int $id
 * @property int $user_id
 * @property int $verse_id
 * @property int $surah_id
 * @property int $course_id
 * @property bool $is_memorized
 * @property bool $is_recited
 * @property int $attempts
 * @property \Illuminate\Support\Carbon|null $started_at
 * @property \Illuminate\Support\Carbon|null $completed_at
 */
class QuranVerseProgress extends Model
{
    protected $table = 'quran_verse_progress';

    protected $fillable = [
        'user_id',
        'verse_id',
        'surah_id',
        'course_id',
        'is_memorized',
        'is_recited',
        'attempts',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'is_memorized' => 'boolean',
            'is_recited' => 'boolean',
            'attempts' => 'integer',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Get the user (student) that owns this progress.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the verse that owns this progress.
     */
    public function verse(): BelongsTo
    {
        return $this->belongsTo(QuranVerse::class, 'verse_id');
    }

    /**
     * Get the surah that owns this progress.
     */
    public function surah(): BelongsTo
    {
        return $this->belongsTo(Surah::class);
    }

    /**
     * Get the course that owns this progress.
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    /**
     * Mark verse as memorized.
     */
    public function markAsMemorized(): void
    {
        $this->update([
            'is_memorized' => true,
            'completed_at' => now(),
        ]);
    }

    /**
     * Mark verse as recited.
     */
    public function markAsRecited(): void
    {
        $this->update([
            'is_recited' => true,
            'is_memorized' => true,
            'completed_at' => now(),
        ]);
    }

    /**
     * Increment attempts.
     */
    public function incrementAttempts(): void
    {
        $this->increment('attempts');
        if (!$this->started_at) {
            $this->update(['started_at' => now()]);
        }
    }
}
