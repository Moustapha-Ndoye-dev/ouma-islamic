<?php

namespace App\Http\Requests\LessonProgress;

use Illuminate\Foundation\Http\FormRequest;

/**
 * UpdateLessonProgressRequest
 * 
 * Validation pour la mise à jour d'une progression
 */
class UpdateLessonProgressRequest extends FormRequest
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
            'progress_percentage' => 'sometimes|integer|min:0|max:100',
            'mark_completed' => 'sometimes|boolean',
            'mark_incomplete' => 'sometimes|boolean',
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
            'progress_percentage.integer' => 'Le pourcentage de progression doit être un nombre entier.',
            'progress_percentage.min' => 'Le pourcentage de progression doit être supérieur ou égal à 0.',
            'progress_percentage.max' => 'Le pourcentage de progression doit être inférieur ou égal à 100.',
            'mark_completed.boolean' => 'Le champ mark_completed doit être un booléen.',
            'mark_incomplete.boolean' => 'Le champ mark_incomplete doit être un booléen.',
        ];
    }
}

