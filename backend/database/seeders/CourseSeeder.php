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
        $admin = User::where('role', 'admin')->first();
        $categories = Category::all();

        if (!$admin || $categories->isEmpty()) {
            $this->command->warn('Veuillez d\'abord exécuter UserSeeder et CategorySeeder.');
            return;
        }

        $courses = [
            // Tajweed
            [
                'title' => 'Introduction au Tajweed',
                'description' => 'Découvrez les bases du Tajweed et apprenez à réciter le Coran avec les règles de prononciation correctes. Ce cours couvre les règles fondamentales de la récitation coranique.',
                'category' => 'Tajweed',
                'level' => 'Débutant',
                'price' => 12500.00,
                'featured' => true,
            ],
            [
                'title' => 'Règles avancées de récitation',
                'description' => 'Perfectionnez votre récitation avec les règles avancées du Tajweed. Maîtrisez les subtilités de la prononciation coranique.',
                'category' => 'Tajweed',
                'level' => 'Avancé',
                'price' => 37500.00,
                'featured' => false,
            ],
            [
                'title' => 'Tajweed Intermédiaire',
                'description' => 'Approfondissez vos connaissances en Tajweed avec des règles plus complexes et des exercices pratiques.',
                'category' => 'Tajweed',
                'level' => 'Intermédiaire',
                'price' => 25000.00,
                'featured' => false,
            ],
            // Mémorisation
            [
                'title' => 'Mémorisation de la Sourate Al-Fatiha',
                'description' => 'Mémorisez la première sourate du Coran avec une méthode structurée et un suivi personnalisé. Cours gratuit pour débuter votre parcours.',
                'category' => 'Mémorisation',
                'level' => 'Débutant',
                'price' => null,
                'featured' => true,
            ],
            [
                'title' => 'Mémorisation du Juz Amma',
                'description' => 'Mémorisez le dernier juz du Coran avec des techniques efficaces. Parfait pour ceux qui veulent commencer par la fin du Coran.',
                'category' => 'Mémorisation',
                'level' => 'Avancé',
                'price' => 50000.00,
                'featured' => false,
            ],
            [
                'title' => 'Mémorisation des Sourates Courtes',
                'description' => 'Mémorisez les sourates courtes du Coran avec une méthode progressive et efficace.',
                'category' => 'Mémorisation',
                'level' => 'Débutant',
                'price' => 15000.00,
                'featured' => false,
            ],
            // Langue Arabe
            [
                'title' => 'Apprendre l\'Arabe pour débutants',
                'description' => 'Maîtrisez les bases de la langue arabe pour mieux comprendre le Coran et les textes islamiques. Alphabet, vocabulaire de base et grammaire élémentaire.',
                'category' => 'Langue Arabe',
                'level' => 'Débutant',
                'price' => 25000.00,
                'featured' => false,
            ],
            [
                'title' => 'Arabe Intermédiaire',
                'description' => 'Approfondissez votre maîtrise de la langue arabe avec des leçons sur la grammaire avancée et le vocabulaire coranique.',
                'category' => 'Langue Arabe',
                'level' => 'Intermédiaire',
                'price' => 30000.00,
                'featured' => false,
            ],
            // Tafsir
            [
                'title' => 'Tafsir de la Sourate Al-Baqarah',
                'description' => 'Explorez en profondeur l\'exégèse de la plus longue sourate du Coran. Comprenez le sens et les enseignements de cette sourate fondamentale.',
                'category' => 'Tafsir',
                'level' => 'Intermédiaire',
                'price' => 37500.00,
                'featured' => true,
            ],
            [
                'title' => 'Tafsir de la Sourate Al-Kahf',
                'description' => 'Découvrez les enseignements et les histoires fascinantes de la Sourate Al-Kahf.',
                'category' => 'Tafsir',
                'level' => 'Intermédiaire',
                'price' => 30000.00,
                'featured' => false,
            ],
            [
                'title' => 'Introduction au Tafsir',
                'description' => 'Apprenez les bases de l\'exégèse coranique et les méthodes d\'interprétation du Coran.',
                'category' => 'Tafsir',
                'level' => 'Débutant',
                'price' => 20000.00,
                'featured' => false,
            ],
            // Fiqh
            [
                'title' => 'Les bases du Fiqh',
                'description' => 'Étudiez les principes fondamentaux de la jurisprudence islamique. Comprenez les règles pratiques de l\'Islam.',
                'category' => 'Fiqh',
                'level' => 'Intermédiaire',
                'price' => 25000.00,
                'featured' => false,
            ],
            [
                'title' => 'Fiqh de la Prière',
                'description' => 'Apprenez les règles détaillées de la prière islamique selon les différentes écoles juridiques.',
                'category' => 'Fiqh',
                'level' => 'Débutant',
                'price' => 20000.00,
                'featured' => false,
            ],
            [
                'title' => 'Fiqh du Jeûne',
                'description' => 'Étudiez les règles du jeûne du Ramadan et des jeûnes surérogatoires.',
                'category' => 'Fiqh',
                'level' => 'Débutant',
                'price' => 15000.00,
                'featured' => false,
            ],
            // Histoire Islamique
            [
                'title' => 'Histoire des Prophètes',
                'description' => 'Découvrez l\'histoire des prophètes mentionnés dans le Coran. Apprenez leurs enseignements et leurs leçons.',
                'category' => 'Histoire Islamique',
                'level' => 'Débutant',
                'price' => 12500.00,
                'featured' => false,
            ],
            [
                'title' => 'Histoire du Prophète Muhammad (SAW)',
                'description' => 'Explorez la vie et la mission du Prophète Muhammad (paix et bénédictions sur lui) de manière détaillée.',
                'category' => 'Histoire Islamique',
                'level' => 'Intermédiaire',
                'price' => 30000.00,
                'featured' => true,
            ],
            [
                'title' => 'Les Compagnons du Prophète',
                'description' => 'Découvrez les histoires et les mérites des compagnons du Prophète (paix et bénédictions sur lui).',
                'category' => 'Histoire Islamique',
                'level' => 'Intermédiaire',
                'price' => 25000.00,
                'featured' => false,
            ],
            // Aqida
            [
                'title' => 'Les Fondements de la Croyance',
                'description' => 'Étudiez les piliers de la foi islamique et les fondements de la croyance musulmane.',
                'category' => 'Aqida',
                'level' => 'Débutant',
                'price' => 20000.00,
                'featured' => false,
            ],
            [
                'title' => 'Les Noms et Attributs d\'Allah',
                'description' => 'Découvrez les beaux noms d\'Allah et leurs significations profondes.',
                'category' => 'Aqida',
                'level' => 'Intermédiaire',
                'price' => 25000.00,
                'featured' => false,
            ],
            // Hadith
            [
                'title' => 'Introduction aux Hadiths',
                'description' => 'Apprenez les bases de l\'étude des hadiths et leur importance dans l\'Islam.',
                'category' => 'Hadith',
                'level' => 'Débutant',
                'price' => 20000.00,
                'featured' => false,
            ],
            [
                'title' => 'Les 40 Hadiths de Nawawi',
                'description' => 'Étudiez la collection célèbre des 40 hadiths de l\'Imam Nawawi avec leurs explications.',
                'category' => 'Hadith',
                'level' => 'Intermédiaire',
                'price' => 30000.00,
                'featured' => false,
            ],
        ];

        foreach ($courses as $courseData) {
            $matchedCategory = $categories->firstWhere('name', $courseData['category']);
            if (!$matchedCategory) {
                $this->command->warn("Categorie introuvable : {$courseData['category']}. Cours ignore.");
                continue;
            }

            $course = Course::create([
                'title' => $courseData['title'],
                'slug' => Str::slug($courseData['title']),
                'description' => $courseData['description'],
                'instructor_id' => $admin->id,
                'category_id' => $matchedCategory->id,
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
