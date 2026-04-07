<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Enrollment — Modèle d'inscription à un cours
 *
 * Représente le lien entre un étudiant et un cours.
 * Cette table de pivot permet de suivre :
 * - Quand l'étudiant s'est inscrit (enrolled_at)
 * - Le statut de son inscription (active, completed, cancelled)
 * - Quand il a terminé le cours (completed_at)
 *
 * Cycle de vie d'une inscription :
 * 1. active    : l'étudiant suit actuellement le cours
 * 2. completed : l'étudiant a terminé toutes les leçons
 * 3. cancelled : l'étudiant s'est désinscrit
 *
 * Scopes disponibles :
 * - active()    : inscriptions en cours
 * - completed() : inscriptions terminées
 *
 * @property int $id
 * @property int $user_id ID de l'étudiant
 * @property int $course_id ID du cours
 * @property string $status Statut (active, completed, cancelled)
 * @property \Illuminate\Support\Carbon $enrolled_at Date d'inscription
 * @property \Illuminate\Support\Carbon|null $completed_at Date de complétion
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property-read User $user
 * @property-read Course $course
 */
class Enrollment extends Model
{
    /**
     * Champs modifiables en masse.
     */
    protected $fillable = [
        'user_id',
        'course_id',
        'status',
        'enrolled_at',
        'completed_at',
    ];

    /**
     * Casts automatiques des attributs.
     */
    protected function casts(): array
    {
        return [
            'enrolled_at'  => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /**
     * Étudiant inscrit.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Cours concerné par l'inscription.
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    // -------------------------------------------------------------------------
    // Scopes
    // -------------------------------------------------------------------------

    /**
     * Filtrer les inscriptions actives.
     *
     * Utilisation : Enrollment::active()->get()
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Filtrer les inscriptions terminées.
     *
     * Utilisation : Enrollment::completed()->get()
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }
}
