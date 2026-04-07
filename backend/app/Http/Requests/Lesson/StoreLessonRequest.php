<?php

namespace App\Http\Requests\Lesson;

use App\Http\Requests\Traits\FailsWithJsonResponse;
use Illuminate\Foundation\Http\FormRequest;

/**
 * StoreLessonRequest — Validation pour la création d'une leçon
 *
 * Seuls les administrateurs peuvent créer des leçons via ce FormRequest.
 * La vérification de l'instructeur est faite dans le controller.
 *
 * Champs requis :
 * - course_id : cours parent existant
 * - title : titre de la leçon
 * - description : description courte
 *
 * Champs optionnels :
 * - slug : généré automatiquement si non fourni
 * - content : contenu complet (HTML/Markdown)
 * - video_url : URL YouTube/Vimeo
 * - duration : durée estimée
 * - order : position (auto-incrémenté si non fourni)
 * - is_locked : verrouillage de la leçon
 */
class StoreLessonRequest extends FormRequest
{
    use FailsWithJsonResponse;

    /**
     * Seuls les administrateurs peuvent créer des leçons.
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
            'course_id'   => ['required', 'integer', 'exists:courses,id'],
            'title'       => ['required', 'string', 'max:255'],
            'slug'        => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'content'     => ['nullable', 'string'],
            'video_url'   => ['nullable', 'url', 'max:500'],
            'duration'    => ['nullable', 'string', 'max:50'],
            'order'       => ['nullable', 'integer', 'min:0'],
            'is_locked'   => ['nullable', 'boolean'],
        ];
    }

    /**
     * Messages d'erreur personnalisés en français.
     */
    public function messages(): array
    {
        return [
            'course_id.required'   => 'Le cours est requis.',
            'course_id.exists'     => 'Le cours sélectionné n\'existe pas.',
            'title.required'       => 'Le titre de la leçon est requis.',
            'description.required' => 'La description de la leçon est requise.',
            'video_url.url'        => 'L\'URL de la vidéo doit être valide.',
        ];
    }
}
