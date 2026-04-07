<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Surah — Modèle de sourate coranique
 *
 * Représente une sourate (chapitre) du Coran.
 * Le Coran contient 114 sourates, chacune avec un nombre variable de versets.
 *
 * Types de sourates :
 * - meccan  : révélée à La Mecque (généralement plus courtes, thèmes spirituels)
 * - medinan : révélée à Médine (généralement plus longues, thèmes sociaux/légaux)
 *
 * @property int $id
 * @property int $number Numéro de la sourate (1-114)
 * @property string $name Nom en arabe
 * @property string $transliteration Nom translittéré (ex: "Al-Fatiha")
 * @property string $translation Traduction du nom (ex: "L'Ouverture")
 * @property string $type Type de révélation (meccan, medinan)
 * @property int $total_verses Nombre total de versets
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|QuranVerse[] $verses
 * @property-read \Illuminate\Database\Eloquent\Collection|Course[] $courses
 */
class Surah extends Model
{
    /**
     * Champs modifiables en masse.
     */
    protected $fillable = [
        'number',
        'name',
        'transliteration',
        'translation',
        'type',
        'total_verses',
    ];

    /**
     * Casts automatiques des attributs.
     */
    protected $casts = [
        'number'       => 'integer',
        'total_verses' => 'integer',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /**
     * Versets de cette sourate.
     *
     * Triés automatiquement par numéro de verset.
     */
    public function verses(): HasMany
    {
        return $this->hasMany(QuranVerse::class)->orderBy('verse_number');
    }

    /**
     * Cours liés à cette sourate.
     *
     * Un cours peut être dédié à l'apprentissage d'une sourate spécifique.
     */
    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }
}
