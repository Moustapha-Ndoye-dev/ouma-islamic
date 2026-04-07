<?php

namespace App\Http\Requests\Auth;

use App\Http\Requests\Traits\FailsWithJsonResponse;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * RegisterRequest — Validation des données d'inscription
 *
 * Valide les champs requis pour créer un nouveau compte utilisateur.
 *
 * Champs validés :
 * - first_name, last_name : requis, max 255 caractères
 * - email : requis, unique, format email valide
 * - password : requis, min 8 caractères, doit être confirmé (password_confirmation)
 * - role : optionnel, défaut 'student' (voir AuthController)
 */
class RegisterRequest extends FormRequest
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
            'first_name' => ['required', 'string', 'max:255'],
            'last_name'  => ['required', 'string', 'max:255'],
            'email'      => ['required', 'email', 'max:255', 'unique:users,email'],
            'password'   => ['required', 'string', 'min:8', 'confirmed'],
            'role'       => ['nullable', 'string', Rule::in(['student', 'admin'])],
        ];
    }

    /**
     * Messages d'erreur personnalisés en français.
     */
    public function messages(): array
    {
        return [
            'first_name.required'  => 'Le prénom est requis.',
            'last_name.required'   => 'Le nom est requis.',
            'email.required'       => 'L\'adresse email est requise.',
            'email.email'          => 'L\'adresse email doit être valide.',
            'email.unique'         => 'Cette adresse email est déjà utilisée.',
            'password.required'    => 'Le mot de passe est requis.',
            'password.min'         => 'Le mot de passe doit contenir au moins 8 caractères.',
            'password.confirmed'   => 'La confirmation du mot de passe ne correspond pas.',
        ];
    }
}
