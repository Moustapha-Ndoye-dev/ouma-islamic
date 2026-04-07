<?php

namespace App\Http\Requests\Course;

use App\Http\Requests\Traits\FailsWithJsonResponse;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * StoreCourseRequest — Validation pour la création d'un cours
 *
 * Seuls les administrateurs peuvent créer des cours.
 *
 * Champs requis :
 * - title : titre du cours
 * - description : description complète
 * - category_id : catégorie existante
 * - level : niveau (Débutant, Intermédiaire, Avancé)
 *
 * Champs optionnels :
 * - slug : généré automatiquement si non fourni
 * - surah_id : pour lier le cours à une sourate
 * - thumbnail, duration, price, featured
 */
class StoreCourseRequest extends FormRequest
{
    use FailsWithJsonResponse;

    /**
     * Seuls les administrateurs peuvent créer des cours.
     */
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isAdmin();
    }

    /**
     * Règles de validation.
     */
    public function rules(): array
    {
        return [
            'title'       => ['required', 'string', 'max:255'],
            'slug'        => ['nullable', 'string', 'max:255', 'unique:courses,slug'],
            'description' => ['required', 'string'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'surah_id'    => ['nullable', 'integer', 'exists:surahs,id'],
            'level'       => ['required', 'string', Rule::in(['Débutant', 'Intermédiaire', 'Avancé'])],
            'thumbnail'   => ['nullable', 'string', 'max:255'],
            'duration'    => ['nullable', 'string', 'max:50'],
            'price'       => ['nullable', 'numeric', 'min:0'],
            'featured'    => ['nullable', 'boolean'],
        ];
    }

    /**
     * Messages d'erreur personnalisés en français.
     */
    public function messages(): array
    {
        return [
            'title.required'       => 'Le titre du cours est requis.',
            'description.required' => 'La description du cours est requise.',
            'category_id.required' => 'La catégorie est requise.',
            'category_id.exists'   => 'La catégorie sélectionnée n\'existe pas.',
            'level.required'       => 'Le niveau est requis.',
            'level.in'             => 'Le niveau doit être Débutant, Intermédiaire ou Avancé.',
            'price.numeric'        => 'Le prix doit être un nombre.',
            'price.min'            => 'Le prix ne peut pas être négatif.',
        ];
    }
}
