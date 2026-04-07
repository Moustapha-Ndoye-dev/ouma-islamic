<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Tests d'inscription aux cours — Catalogue, inscription, isolation des donnees.
 */
class CourseEnrollmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_le_catalogue_de_cours_est_public(): void
    {
        Category::factory()->create();
        Course::factory()->count(3)->create();

        $response = $this->getJson('/api/v1/courses');

        $response->assertOk()
                 ->assertJsonPath('success', true);
    }

    public function test_un_etudiant_peut_sinscrire_a_un_cours(): void
    {
        $student = User::factory()->student()->create();
        $course  = Course::factory()->create(['is_published' => true]);
        $token   = $student->createToken('test')->plainTextToken;

        $response = $this->postJson('/api/v1/enroll', [
            'course_id' => $course->id,
        ], [
            'Authorization' => "Bearer $token",
        ]);

        $response->assertStatus(201)
                 ->assertJsonPath('success', true);

        $this->assertDatabaseHas('enrollments', [
            'user_id'   => $student->id,
            'course_id' => $course->id,
            'status'    => 'active',
        ]);
    }

    public function test_double_inscription_est_refusee(): void
    {
        $student = User::factory()->student()->create();
        $course  = Course::factory()->create(['is_published' => true]);
        $token   = $student->createToken('test')->plainTextToken;
        $headers = ['Authorization' => "Bearer $token"];

        $this->postJson('/api/v1/enroll', ['course_id' => $course->id], $headers);
        $response = $this->postJson('/api/v1/enroll', ['course_id' => $course->id], $headers);

        $response->assertStatus(409);
    }

    public function test_un_etudiant_voit_uniquement_ses_inscriptions(): void
    {
        $student1 = User::factory()->student()->create();
        $student2 = User::factory()->student()->create();
        $course   = Course::factory()->create(['is_published' => true]);

        $token1 = $student1->createToken('test')->plainTextToken;
        $token2 = $student2->createToken('test')->plainTextToken;

        $this->postJson('/api/v1/enroll', ['course_id' => $course->id], [
            'Authorization' => "Bearer $token1",
        ]);

        $response = $this->getJson('/api/v1/enrollments', [
            'Authorization' => "Bearer $token2",
        ]);

        $response->assertOk();
        $enrollments = $response->json('data') ?? [];
        $this->assertEmpty($enrollments);
    }

    public function test_un_admin_ne_peut_pas_sinscrire(): void
    {
        $admin  = User::factory()->admin()->create();
        $course = Course::factory()->create(['is_published' => true]);
        $token  = $admin->createToken('test')->plainTextToken;

        $response = $this->postJson('/api/v1/enroll', [
            'course_id' => $course->id,
        ], [
            'Authorization' => "Bearer $token",
        ]);

        $response->assertStatus(403);
    }
}
