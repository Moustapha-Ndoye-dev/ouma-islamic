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
                'name' => 'Al Quran',
                'slug' => 'al-quran',
                'description' => 'Tous les cours liés au Saint Coran : récitation, mémorisation, compréhension et exégèse.',
                'icon' => 'book',
                'order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Apprentissage du Coran',
                'slug' => 'apprentissage-du-coran',
                'description' => 'Cours de lecture et récitation du Coran avec les règles de Tajwid.',
                'icon' => 'book-open',
                'order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Alphabet Arabe',
                'slug' => 'alphabet-arabe',
                'description' => 'Apprenez les bases de l\'alphabet arabe : lettres, prononciation, écriture et règles fondamentales.',
                'icon' => 'a',
                'order' => 3,
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
