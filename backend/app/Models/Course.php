<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Course — Modèle de cours
 *
 * Représente un cours sur la plateforme. Il existe deux types de cours :
 *
 * 1. Cours classiques : contiennent des leçons (lessons) avec du contenu structuré
 * 2. Cours Coran : liés à une sourate (surah_id), la progression se fait par verset
 *
 * Un cours appartient toujours à :
 * - Un instructeur (professeur ou admin qui l'a créé)
 * - Une catégorie (Tajweed, Mémorisation, Fiqh, etc.)
 *
 * Scopes disponibles :
 * - published() : cours publiés uniquement (visibles par les étudiants)
 * - featured()  : cours mis en avant sur la page d'accueil
 *
 * @property int $id
 * @property string $title Titre du cours
 * @property string $slug URL-friendly identifier
 * @property string $description Description complète
 * @property int $instructor_id ID de l'instructeur (User)
 * @property int $category_id ID de la catégorie
 * @property int|null $surah_id ID de la sourate (pour cours Coran)
 * @property string $level Niveau requis (Débutant, Intermédiaire, Avancé)
 * @property string|null $thumbnail URL de l'image du cours
 * @property string|null $duration Durée estimée (ex: "2h30")
 * @property int $lessons_count Nombre de leçons
 * @property float|null $price Prix du cours (null = gratuit)
 * @property float|null $rating Note moyenne (1-5)
 * @property int $students_count Nombre d'étudiants inscrits
 * @property bool $featured Mis en avant sur la page d'accueil
 * @property bool $is_published Publié et visible par les étudiants
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 *
 * @property-read User $instructor
 * @property-read Category $category
 * @property-read Surah|null $surah
 * @property-read \Illuminate\Database\Eloquent\Collection|Lesson[] $lessons
 * @property-read \Illuminate\Database\Eloquent\Collection|Enrollment[] $enrollments
 */
class Course extends Model
{
    use SoftDeletes;

    /**
     * Champs modifiables en masse.
     */
    protected $fillable = [
        'title',
        'slug',
        'description',
        'instructor_id',
        'category_id',
        'surah_id',
        'level',
        'thumbnail',
        'duration',
        'lessons_count',
        'price',
        'rating',
        'students_count',
        'featured',
        'is_published',
    ];

    /**
     * Casts automatiques des attributs.
     */
    protected function casts(): array
    {
        return [
            'lessons_count'  => 'integer',
            'price'          => 'decimal:2',
            'rating'         => 'decimal:2',
            'students_count' => 'integer',
            'featured'       => 'boolean',
            'is_published'   => 'boolean',
        ];
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /**
     * Instructeur du cours.
     *
     * Le professeur ou admin qui a créé ce cours.
     */
    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    /**
     * Catégorie du cours.
     *
     * Permet de classifier les cours (Tajweed, Fiqh, Histoire, etc.).
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Sourate associée (pour les cours Coran).
     *
     * Si surah_id est défini, ce cours est lié à une sourate du Coran
     * et la progression se fait verset par verset.
     */
    public function surah(): BelongsTo
    {
        return $this->belongsTo(Surah::class);
    }

    /**
     * Leçons du cours.
     *
     * Triées automatiquement par leur champ 'order'.
     */
    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('order');
    }

    /**
     * Inscriptions au cours.
     *
     * Liste de tous les étudiants inscrits à ce cours.
     */
    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    // -------------------------------------------------------------------------
    // Scopes (filtres de requête réutilisables)
    // -------------------------------------------------------------------------

    /**
     * Filtrer les cours publiés uniquement.
     *
     * Utilisation : Course::published()->get()
     */
    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    /**
     * Filtrer les cours mis en avant.
     *
     * Utilisé pour afficher les cours sur la page d'accueil.
     * Utilisation : Course::featured()->get()
     */
    public function scopeFeatured($query)
    {
        return $query->where('featured', true);
    }
}
