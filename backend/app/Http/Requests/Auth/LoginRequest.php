<?php

namespace App\Http\Requests\Auth;

use App\Http\Requests\Traits\FailsWithJsonResponse;
use Illuminate\Foundation\Http\FormRequest;

/**
 * LoginRequest — Validation des données de connexion
 *
 * Valide les champs email et password pour la connexion.
 * Le mot de passe minimum est de 8 caractères (cohérent avec RegisterRequest).
 */
class LoginRequest extends FormRequest
{
    use FailsWithJsonResponse;

    /**
     * Toujours autorisé (route publique).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Règles de validation.
     */
    public function rules(): array
    {
        return [
            'email'    => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8'],
        ];
    }

    /**
     * Messages d'erreur personnalisés en français.
     */
    public function messages(): array
    {
        return [
            'email.required'    => 'L\'adresse email est requise.',
            'email.email'       => 'L\'adresse email doit être valide.',
            'password.required' => 'Le mot de passe est requis.',
            'password.min'      => 'Le mot de passe doit contenir au moins 8 caractères.',
        ];
    }
}
