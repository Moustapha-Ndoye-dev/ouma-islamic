<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Tests d'authentification — Inscription, connexion, deconnexion, session.
 */
class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_un_utilisateur_peut_sinscrire(): void
    {
        $response = $this->postJson('/api/v1/register', [
            'first_name' => 'Ahmed',
            'last_name'  => 'Ben Ali',
            'email'      => 'ahmed@test.com',
            'password'   => 'MotDePasse123!',
            'password_confirmation' => 'MotDePasse123!',
        ]);

        $response->assertStatus(201)
                 ->assertJsonStructure(['success', 'data' => ['token']]);

        $this->assertDatabaseHas('users', ['email' => 'ahmed@test.com']);
    }

    public function test_un_utilisateur_peut_se_connecter(): void
    {
        $user = User::factory()->create([
            'email'    => 'test@ouma.com',
            'password' => bcrypt('password'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email'    => 'test@ouma.com',
            'password' => 'password',
        ]);

        $response->assertOk()
                 ->assertJsonPath('success', true)
                 ->assertJsonStructure(['data' => ['token', 'user']]);
    }

    public function test_connexion_echoue_avec_mauvais_mot_de_passe(): void
    {
        User::factory()->create([
            'email'    => 'test@ouma.com',
            'password' => bcrypt('password'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email'    => 'test@ouma.com',
            'password' => 'mauvais',
        ]);

        $response->assertStatus(401);
    }

    public function test_route_protegee_refuse_sans_token(): void
    {
        $response = $this->getJson('/api/v1/enrollments');

        $response->assertStatus(401);
    }

    public function test_route_protegee_accepte_avec_token(): void
    {
        $user  = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->getJson('/api/v1/me', [
            'Authorization' => "Bearer $token",
        ]);

        $response->assertOk()
                 ->assertJsonPath('success', true);
    }

    public function test_un_utilisateur_peut_se_deconnecter(): void
    {
        $user  = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->postJson('/api/v1/logout', [], [
            'Authorization' => "Bearer $token",
        ]);

        $response->assertOk();
    }
}
