<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * AuthController - Authentification via Laravel Sanctum.
 *
 * Responsabilites :
 * - Inscription (register) : cree un compte et retourne un token
 * - Connexion (login) : verifie les identifiants et retourne un token
 * - Deconnexion (logout) : revoque le token courant
 * - Profil (me) : retourne l'utilisateur authentifie
 */
class AuthController extends Controller
{
    use ApiResponseTrait;

    /**
     * Inscrire un nouvel utilisateur.
     *
     * Algorithme :
     * 1. Valider les donnees via RegisterRequest
     * 2. Creer l'utilisateur avec mot de passe hashe (bcrypt)
     * 3. Generer un token Sanctum pour connexion immediate
     * 4. Retourner l'utilisateur et le token
     *
     * @param  RegisterRequest $request
     * @return JsonResponse  201
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'first_name' => $request->first_name,
            'last_name'  => $request->last_name,
            'email'      => $request->email,
            'password'   => Hash::make($request->password),
            'role'       => $request->role ?? 'student',
            'is_active'  => true,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->success([
            'user'       => new UserResource($user),
            'token'      => $token,
            'token_type' => 'Bearer',
        ], 'Inscription reussie.', 201);
    }

    /**
     * Connecter un utilisateur existant.
     *
     * Algorithme :
     * 1. Chercher l'utilisateur par email
     * 2. Verifier le mot de passe avec Hash::check (bcrypt compare)
     *    Si incorrect : lever une ValidationException
     * 3. Verifier que le compte est actif (is_active = true)
     *    Si inactif : retourner 403
     * 4. Generer un nouveau token Sanctum et le retourner
     *
     * @param  LoginRequest $request
     * @return JsonResponse
     * @throws ValidationException
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants fournis sont incorrects.'],
            ]);
        }

        if (!$user->is_active) {
            return $this->error('Votre compte a ete desactive.', 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->success([
            'user'       => new UserResource($user),
            'token'      => $token,
            'token_type' => 'Bearer',
        ], 'Connexion reussie.');
    }

    /**
     * Deconnecter l'utilisateur actuel.
     *
     * Supprime uniquement le token utilise pour cette requete
     * (pas les autres tokens : multi-appareils possible).
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return $this->success(null, 'Deconnexion reussie.');
    }

    /**
     * Recuperer le profil de l'utilisateur connecte.
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function me(Request $request): JsonResponse
    {
        return $this->success(new UserResource($request->user()));
    }
}
