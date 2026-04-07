<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * QuranVerse — Modèle de verset coranique
 *
 * Représente un verset (ayah) du Coran.
 * Les versets sont organisés par sourate et numérotés séquentiellement.
 *
 * Chaque verset contient :
 * - Le texte arabe original
 * - La traduction en français
 *
 * Ce modèle est utilisé pour :
 * - L'affichage du Coran dans l'application
 * - Le suivi de la progression de mémorisation (via QuranVerseProgress)
 *
 * @property int $id
 * @property int $surah_id ID de la sourate
 * @property int $verse_number Numéro du verset dans la sourate
 * @property string $text Texte arabe du verset
 * @property string $translation Traduction française
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property-read Surah $surah
 * @property-read \Illuminate\Database\Eloquent\Collection|QuranVerseProgress[] $progress
 */
class QuranVerse extends Model
{
    /**
     * Champs modifiables en masse.
     */
    protected $fillable = [
        'surah_id',
        'verse_number',
        'text',
        'translation',
    ];

    /**
     * Casts automatiques des attributs.
     */
    protected $casts = [
        'surah_id'     => 'integer',
        'verse_number' => 'integer',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /**
     * Sourate contenant ce verset.
     */
    public function surah(): BelongsTo
    {
        return $this->belongsTo(Surah::class);
    }

    /**
     * Enregistrements de progression sur ce verset.
     *
     * Permet de suivre quels étudiants ont mémorisé/récité ce verset.
     */
    public function progress(): HasMany
    {
        return $this->hasMany(QuranVerseProgress::class, 'verse_id');
    }
}
