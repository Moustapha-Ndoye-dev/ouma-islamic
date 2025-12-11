<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Tajweed',
                'slug' => 'tajweed',
                'description' => 'Apprenez les règles de récitation coranique avec précision et beauté.',
                'icon' => 'book',
                'order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Mémorisation',
                'slug' => 'memorisation',
                'description' => 'Mémorisez le Coran avec des méthodes éprouvées et un suivi personnalisé.',
                'icon' => 'graduation-cap',
                'order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Langue Arabe',
                'slug' => 'langue-arabe',
                'description' => 'Maîtrisez la langue arabe pour mieux comprendre le Coran.',
                'icon' => 'language',
                'order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Tafsir',
                'slug' => 'tafsir',
                'description' => 'Découvrez l\'exégèse et l\'interprétation des versets coraniques.',
                'icon' => 'book-open',
                'order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'Fiqh',
                'slug' => 'fiqh',
                'description' => 'Étudiez la jurisprudence islamique et les règles pratiques.',
                'icon' => 'scale',
                'order' => 5,
                'is_active' => true,
            ],
            [
                'name' => 'Histoire Islamique',
                'slug' => 'histoire-islamique',
                'description' => 'Explorez l\'histoire de l\'Islam et des civilisations musulmanes.',
                'icon' => 'history',
                'order' => 6,
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
