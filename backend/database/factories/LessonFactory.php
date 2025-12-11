<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Lesson>
 */
class LessonFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $titles = [
            'Introduction à la leçon',
            'Les règles de base',
            'Pratique et exercices',
            'Récitation guidée',
            'Révision et consolidation',
            'Application pratique',
        ];

        $title = fake()->randomElement($titles) . ' ' . fake()->numberBetween(1, 10);
        $slug = Str::slug($title);

        return [
            'course_id' => Course::factory(),
            'title' => $title,
            'slug' => $slug,
            'description' => fake()->paragraph(2),
            'content' => fake()->paragraphs(5, true),
            'video_url' => fake()->optional()->url(),
            'audio_url' => fake()->optional()->url(),
            'duration' => fake()->randomElement(['15min', '20min', '30min', '45min', '1h']),
            'order' => fake()->numberBetween(1, 20),
            'is_locked' => false,
        ];
    }

    /**
     * Indicate that the lesson is locked.
     */
    public function locked(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_locked' => true,
        ]);
    }
}
