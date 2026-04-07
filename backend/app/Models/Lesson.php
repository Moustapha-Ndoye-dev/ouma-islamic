<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Lesson — Modèle de leçon
 *
 * Une leçon est une unité de contenu au sein d'un cours.
 * Elle peut contenir du texte, une vidéo et des versets (pour les cours coraniques).
 *
 * L'ordre des leçons est géré par le champ 'order' (auto-incrémenté à la création).
 * Une leçon peut être verrouillée (is_locked) pour être accessible uniquement
 * après avoir complété les leçons précédentes.
 *
 * Scopes disponibles :
 * - unlocked() : leçons accessibles sans prérequis
 *
 * @property int $id
 * @property int $course_id ID du cours parent
 * @property string $title Titre de la leçon
 * @property string|null $slug URL-friendly identifier
 * @property string $description Description courte
 * @property string|null $content Contenu complet (HTML/Markdown)
 * @property string|null $video_url URL de la vidéo (YouTube, Vimeo, etc.)
 * @property string|null $duration Durée estimée (ex: "15min")
 * @property int $order Position dans le cours (tri automatique)
 * @property bool $is_locked Verrouillée (nécessite de compléter les précédentes)
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 *
 * @property-read Course $course
 * @property-read \Illuminate\Database\Eloquent\Collection|Verse[] $verses
 * @property-read \Illuminate\Database\Eloquent\Collection|LessonProgress[] $progress
 */
class Lesson extends Model
{
    use SoftDeletes;

    /**
     * Champs modifiables en masse.
     */
    protected $fillable = [
        'course_id',
        'title',
        'slug',
        'description',
        'content',
        'video_url',
        'duration',
        'order',
        'is_locked',
    ];

    /**
     * Casts automatiques des attributs.
     */
    protected function casts(): array
    {
        return [
            'order'     => 'integer',
            'is_locked' => 'boolean',
        ];
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /**
     * Cours parent de cette leçon.
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    /**
     * Versets associés à cette leçon.
     *
     * Pour les cours coraniques, permet d'associer des versets
     * du Coran à étudier dans cette leçon.
     * Triés automatiquement par leur champ 'order'.
     */
    public function verses(): HasMany
    {
        return $this->hasMany(Verse::class)->orderBy('order');
    }

    /**
     * Enregistrements de progression sur cette leçon.
     *
     * Chaque étudiant a un enregistrement de progression distinct.
     */
    public function progress(): HasMany
    {
        return $this->hasMany(LessonProgress::class);
    }

    // -------------------------------------------------------------------------
    // Scopes
    // -------------------------------------------------------------------------

    /**
     * Filtrer les leçons déverrouillées.
     *
     * Utilisation : Lesson::unlocked()->get()
     */
    public function scopeUnlocked($query)
    {
        return $query->where('is_locked', false);
    }
}
