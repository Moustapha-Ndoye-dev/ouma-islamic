<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Course>
 */
class CourseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $titles = [
            'Introduction au Tajweed',
            'Mémorisation de la Sourate Al-Fatiha',
            'Apprendre l\'Arabe pour débutants',
            'Tafsir de la Sourate Al-Baqarah',
            'Les bases du Fiqh',
            'Histoire des Prophètes',
            'Règles de récitation coranique',
            'Mémorisation du Juz Amma',
        ];

        $title = fake()->randomElement($titles);
        $slug = Str::slug($title);
        $levels = ['Débutant', 'Intermédiaire', 'Avancé'];

        return [
            'title' => $title,
            'slug' => $slug,
            'description' => fake()->paragraphs(3, true),
            'instructor_id' => User::factory()->teacher(),
            'category_id' => Category::factory(),
            'level' => fake()->randomElement($levels),
            'thumbnail' => null,
            'duration' => fake()->randomElement(['5h', '10h', '15h', '20h', '30h']),
            'lessons_count' => fake()->numberBetween(5, 20),
            'price' => fake()->randomElement([null, 12500.00, 25000.00, 37500.00]),
            'rating' => fake()->randomFloat(1, 3.5, 5.0),
            'students_count' => fake()->numberBetween(0, 500),
            'featured' => fake()->boolean(20),
            'is_published' => true,
        ];
    }

    /**
     * Indicate that the course is featured.
     */
    public function featured(): static
    {
        return $this->state(fn (array $attributes) => [
            'featured' => true,
        ]);
    }

    /**
     * Indicate that the course is unpublished.
     */
    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_published' => false,
        ]);
    }

    /**
     * Indicate that the course is free.
     */
    public function free(): static
    {
        return $this->state(fn (array $attributes) => [
            'price' => null,
        ]);
    }
}
