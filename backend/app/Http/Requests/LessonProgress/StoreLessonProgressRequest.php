<?php

namespace App\Http\Requests\LessonProgress;

use Illuminate\Foundation\Http\FormRequest;

/**
 * StoreLessonProgressRequest
 * 
 * Validation pour la création/mise à jour d'une progression
 */
class StoreLessonProgressRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true; // Authorization handled in controller
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'lesson_id' => 'required|exists:lessons,id',
            'progress_percentage' => 'nullable|integer|min:0|max:100',
            'mark_completed' => 'nullable|boolean',
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'lesson_id.required' => 'La leçon est requise.',
            'lesson_id.exists' => 'La leçon sélectionnée n\'existe pas.',
            'progress_percentage.integer' => 'Le pourcentage de progression doit être un nombre entier.',
            'progress_percentage.min' => 'Le pourcentage de progression doit être supérieur ou égal à 0.',
            'progress_percentage.max' => 'Le pourcentage de progression doit être inférieur ou égal à 100.',
            'mark_completed.boolean' => 'Le champ mark_completed doit être un booléen.',
        ];
    }
}

