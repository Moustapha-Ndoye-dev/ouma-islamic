<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CourseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $teachers = User::where('role', 'teacher')->get();
        $categories = Category::all();

        if ($teachers->isEmpty() || $categories->isEmpty()) {
            $this->command->warn('Veuillez d\'abord exécuter UserSeeder et CategorySeeder.');
            return;
        }

        $courses = [
            [
                'title' => 'Introduction au Tajweed',
                'description' => 'Découvrez les bases du Tajweed et apprenez à réciter le Coran avec les règles de prononciation correctes.',
                'category' => 'Tajweed',
                'level' => 'Débutant',
                'price' => 12500.00,
                'featured' => true,
            ],
            [
                'title' => 'Mémorisation de la Sourate Al-Fatiha',
                'description' => 'Mémorisez la première sourate du Coran avec une méthode structurée et un suivi personnalisé.',
                'category' => 'Mémorisation',
                'level' => 'Débutant',
                'price' => null,
                'featured' => true,
            ],
            [
                'title' => 'Apprendre l\'Arabe pour débutants',
                'description' => 'Maîtrisez les bases de la langue arabe pour mieux comprendre le Coran et les textes islamiques.',
                'category' => 'Langue Arabe',
                'level' => 'Débutant',
                'price' => 25000.00,
                'featured' => false,
            ],
            [
                'title' => 'Tafsir de la Sourate Al-Baqarah',
                'description' => 'Explorez en profondeur l\'exégèse de la plus longue sourate du Coran.',
                'category' => 'Tafsir',
                'level' => 'Intermédiaire',
                'price' => 37500.00,
                'featured' => true,
            ],
            [
                'title' => 'Les bases du Fiqh',
                'description' => 'Étudiez les principes fondamentaux de la jurisprudence islamique.',
                'category' => 'Fiqh',
                'level' => 'Intermédiaire',
                'price' => 25000.00,
                'featured' => false,
            ],
            [
                'title' => 'Mémorisation du Juz Amma',
                'description' => 'Mémorisez le dernier juz du Coran avec des techniques efficaces.',
                'category' => 'Mémorisation',
                'level' => 'Avancé',
                'price' => 50000.00,
                'featured' => false,
            ],
            [
                'title' => 'Règles avancées de récitation',
                'description' => 'Perfectionnez votre récitation avec les règles avancées du Tajweed.',
                'category' => 'Tajweed',
                'level' => 'Avancé',
                'price' => 37500.00,
                'featured' => false,
            ],
            [
                'title' => 'Histoire des Prophètes',
                'description' => 'Découvrez l\'histoire des prophètes mentionnés dans le Coran.',
                'category' => 'Histoire Islamique',
                'level' => 'Débutant',
                'price' => 12500.00,
                'featured' => false,
            ],
        ];

        foreach ($courses as $courseData) {
            $category = $categories->where('name', $courseData['category'])->first();
            $teacher = $teachers->random();

            $course = Course::create([
                'title' => $courseData['title'],
                'slug' => Str::slug($courseData['title']),
                'description' => $courseData['description'],
                'instructor_id' => $teacher->id,
                'category_id' => $category->id,
                'level' => $courseData['level'],
                'duration' => fake()->randomElement(['5h', '10h', '15h', '20h']),
                'lessons_count' => 0,
                'price' => $courseData['price'],
                'rating' => fake()->randomFloat(1, 4.0, 5.0),
                'students_count' => fake()->numberBetween(10, 200),
                'featured' => $courseData['featured'],
                'is_published' => true,
            ]);

            // Créer des leçons pour chaque cours
            $lessonsCount = fake()->numberBetween(5, 12);
            for ($i = 1; $i <= $lessonsCount; $i++) {
                Lesson::create([
                    'course_id' => $course->id,
                    'title' => "Leçon {$i}: " . fake()->sentence(3),
                    'slug' => Str::slug("lecon-{$i}"),
                    'description' => fake()->paragraph(2),
                    'content' => fake()->paragraphs(3, true),
                    'duration' => fake()->randomElement(['15min', '20min', '30min']),
                    'order' => $i,
                    'is_locked' => $i > 1, // Première leçon débloquée
                ]);
            }

            // Mettre à jour le nombre de leçons
            $course->update(['lessons_count' => $lessonsCount]);
        }
    }
}
