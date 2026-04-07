<?php

namespace App\Http\Requests\Traits;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

/**
 * FailsWithJsonResponse — Trait pour uniformiser les réponses d'erreur de validation
 *
 * Ce trait permet de retourner des erreurs de validation au format JSON standardisé
 * au lieu du comportement par défaut de Laravel (redirection ou HTML).
 *
 * Format de la réponse d'erreur :
 * {
 *     "success": false,
 *     "message": "Erreur de validation.",
 *     "errors": { "champ": ["message d'erreur"] }
 * }
 *
 * Utilisation : ajoutez `use FailsWithJsonResponse;` dans votre FormRequest.
 */
trait FailsWithJsonResponse
{
    /**
     * Gérer l'échec de validation en retournant une réponse JSON.
     *
     * @throws HttpResponseException
     */
    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            response()->json([
                'success' => false,
                'message' => 'Erreur de validation.',
                'errors'  => $validator->errors(),
            ], 422)
        );
    }
}
