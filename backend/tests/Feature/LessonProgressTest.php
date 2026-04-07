<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Tests de progression des lecons — Suivi, completion, isolation par utilisateur.
 */
class LessonProgressTest extends TestCase
{
    use RefreshDatabase;

    private function authenticatedStudent(): array
    {
        $student = User::factory()->student()->create();
        $token   = $student->createToken('test')->plainTextToken;

        return [$student, ['Authorization' => "Bearer $token"]];
    }

    public function test_un_etudiant_peut_creer_une_progression(): void
    {
        [$student, $headers] = $this->authenticatedStudent();
        $course = Course::factory()->create(['is_published' => true]);
        $lesson = Lesson::factory()->create(['course_id' => $course->id]);

        $response = $this->postJson('/api/v1/lesson-progress', [
            'lesson_id'           => $lesson->id,
            'course_id'           => $course->id,
            'progress_percentage' => 50,
        ], $headers);

        $response->assertStatus(201)
                 ->assertJsonPath('success', true);
    }

    public function test_un_etudiant_voit_sa_progression(): void
    {
        [$student, $headers] = $this->authenticatedStudent();

        $response = $this->getJson('/api/v1/lesson-progress', $headers);

        $response->assertOk()
                 ->assertJsonPath('success', true);
    }

    public function test_les_categories_sont_accessibles_publiquement(): void
    {
        Category::factory()->count(3)->create();

        $response = $this->getJson('/api/v1/categories');

        $response->assertOk()
                 ->assertJsonPath('success', true);
    }
}
