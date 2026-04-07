<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Surah;
use App\Models\User;
use Illuminate\Support\Str;

/**
 * EnrollmentService - Logique metier des inscriptions aux cours.
 *
 * Ce service centralise les operations d'inscription complexes
 * qui etaient auparavant dans le controller.
 *
 * Responsabilites :
 * - Verifier si un utilisateur est deja inscrit
 * - Creer une inscription et mettre a jour le compteur d'etudiants
 * - Trouver ou creer un cours pour une sourate (auto-creation)
 * - Annuler une inscription et mettre a jour le compteur
 */
class EnrollmentService
{
    /**
     * Verifier si un utilisateur est deja inscrit a un cours.
     *
     * @param  int $userId
     * @param  int $courseId
     * @return bool
     */
    public function isAlreadyEnrolled(int $userId, int $courseId): bool
    {
        return Enrollment::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->exists();
    }

    /**
     * Inscrire un utilisateur a un cours.
     *
     * Algorithme :
     * 1. Creer l'enregistrement d'inscription avec status = 'active'
     * 2. Incrementer le compteur students_count du cours (+1)
     * 3. Charger les relations user et course pour la reponse
     *
     * @param  User   $user
     * @param  Course $course
     * @return Enrollment
     */
    public function enroll(User $user, Course $course): Enrollment
    {
        $enrollment = Enrollment::create([
            'user_id'     => $user->id,
            'course_id'   => $course->id,
            'status'      => 'active',
            'enrolled_at' => now(),
        ]);

        $course->increment('students_count');
        $enrollment->load(['user', 'course']);

        return $enrollment;
    }

    /**
     * Annuler une inscription.
     *
     * Algorithme :
     * 1. Decrementer le compteur students_count du cours (-1)
     * 2. Supprimer l'enregistrement d'inscription
     *
     * @param  Enrollment $enrollment
     * @return void
     */
    public function cancel(Enrollment $enrollment): void
    {
        $enrollment->course->decrement('students_count');
        $enrollment->delete();
    }

    /**
     * Trouver ou creer un cours pour une sourate donnee.
     *
     * Algorithme :
     * 1. Chercher un cours existant lie a cette surah_id
     *    -> Si trouve, le retourner directement
     * 2. Charger la sourate et la categorie Coran depuis la base
     *    -> Si l'un des deux est introuvable, retourner null
     * 3. Construire la description a partir des metadonnees de la sourate :
     *    - Traduire le type (meccan -> mecquoise, medinan -> medinoise)
     *    - Indiquer le nombre de versets
     * 4. Trouver un instructeur admin (sinon utiliser le fallback)
     * 5. Creer le cours avec les valeurs par defaut
     *
     * @param  int $surahId
     * @param  int $fallbackInstructorId
     * @return Course|null
     */
    public function findOrCreateCourseForSurah(int $surahId, int $fallbackInstructorId): ?Course
    {
        $existing = Course::where('surah_id', $surahId)->first();
        if ($existing) {
            return $existing;
        }

        $surah = Surah::find($surahId);
        $category = Category::where('slug', 'al-quran')
            ->orWhere('slug', 'apprentissage-du-coran')
            ->orWhere('name', 'Al Quran')
            ->orWhere('name', 'Apprentissage du Coran')
            ->first();

        if (!$surah || !$category) {
            return null;
        }

        $surahType  = $surah->type === 'meccan' ? 'mecquoise' : 'medinoise';
        $versesWord = $surah->total_verses > 1 ? 'versets' : 'verset';
        $description = sprintf(
            'Apprenez et memorisez la sourate %s (%s). Cette sourate %s contient %d %s.',
            $surah->transliteration,
            $surah->translation,
            $surahType,
            $surah->total_verses,
            $versesWord
        );

        $instructorId = User::where('role', 'admin')->value('id') ?? $fallbackInstructorId;

        return Course::create([
            'title'         => "Sourate {$surah->number}: {$surah->transliteration}",
            'slug'          => Str::slug("sourate-{$surah->number}-{$surah->transliteration}"),
            'description'   => $description,
            'category_id'   => $category->id,
            'instructor_id' => $instructorId,
            'surah_id'      => $surah->id,
            'level'         => 'Debutant',
            'lessons_count' => 0,
            'is_published'  => true,
            'featured'      => false,
        ]);
    }
}
