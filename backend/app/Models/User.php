<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * User — Modèle utilisateur de la plateforme
 *
 * Représente tous les types d'utilisateurs : étudiants, professeurs et administrateurs.
 * Le rôle détermine les permissions et fonctionnalités accessibles.
 *
 * Rôles disponibles :
 * - student : peut s'inscrire aux cours et suivre sa progression
 * - teacher : peut créer et gérer des cours et leçons
 * - admin   : accès complet à toutes les fonctionnalités
 *
 * Relations :
 * - courses()        : cours créés par cet utilisateur (en tant qu'instructeur)
 * - enrollments()    : inscriptions aux cours (pour les étudiants)
 * - lessonProgress() : progression sur les leçons
 *
 * Attributs calculés :
 * - full_name : concaténation de first_name et last_name
 *
 * @property int $id
 * @property string $first_name
 * @property string $last_name
 * @property string $email
 * @property string $password
 * @property string $role (student, teacher, admin)
 * @property string|null $avatar URL de l'avatar
 * @property bool $is_active Compte actif ou désactivé
 * @property int $verses_per_session Nombre de versets par session d'apprentissage
 * @property \Illuminate\Support\Carbon|null $email_verified_at
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 *
 * @property-read string $full_name
 * @property-read \Illuminate\Database\Eloquent\Collection|Course[] $courses
 * @property-read \Illuminate\Database\Eloquent\Collection|Enrollment[] $enrollments
 * @property-read \Illuminate\Database\Eloquent\Collection|LessonProgress[] $lessonProgress
 */
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * Champs modifiables en masse.
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'password',
        'role',
        'avatar',
        'is_active',
        'verses_per_session',
    ];

    /**
     * Champs exclus de la sérialisation JSON (sécurité).
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Définir les casts automatiques des attributs.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
            'is_active'         => 'boolean',
        ];
    }

    // -------------------------------------------------------------------------
    // Accesseurs (attributs calculés)
    // -------------------------------------------------------------------------

    /**
     * Obtenir le nom complet de l'utilisateur.
     *
     * Utilisé dans les interfaces pour afficher le nom de manière lisible.
     * Exemple : "Ahmed Ben Ali"
     */
    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }

    // -------------------------------------------------------------------------
    // Vérification des rôles
    // -------------------------------------------------------------------------

    /**
     * Vérifier si l'utilisateur est un étudiant.
     */
    public function isStudent(): bool
    {
        return $this->role === 'student';
    }

    /**
     * Vérifier si l'utilisateur est un professeur.
     */
    public function isTeacher(): bool
    {
        return $this->role === 'teacher';
    }

    /**
     * Vérifier si l'utilisateur est un administrateur.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /**
     * Cours créés par cet utilisateur (relation instructeur).
     *
     * Un professeur ou admin peut créer plusieurs cours.
     * La clé étrangère est 'instructor_id' dans la table courses.
     */
    public function courses(): HasMany
    {
        return $this->hasMany(Course::class, 'instructor_id');
    }

    /**
     * Inscriptions aux cours de cet utilisateur.
     *
     * Permet de savoir à quels cours l'étudiant est inscrit
     * et son statut (active, completed, cancelled).
     */
    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    /**
     * Progression sur les leçons de cet utilisateur.
     *
     * Stocke le pourcentage de complétion et le statut
     * de chaque leçon suivie par l'étudiant.
     */
    public function lessonProgress(): HasMany
    {
        return $this->hasMany(LessonProgress::class);
    }

    /**
     * Progression de mémorisation des versets du Coran.
     *
     * Chaque entrée représente l'état de mémorisation d'un verset
     * (mémorisé, récité, nombre de tentatives).
     */
    public function quranVerseProgress(): HasMany
    {
        return $this->hasMany(QuranVerseProgress::class);
    }
}
