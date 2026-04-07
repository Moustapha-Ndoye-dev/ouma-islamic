<?php

namespace App\Http\Requests\Verse;

use Illuminate\Foundation\Http\FormRequest;

/**
 * StoreVerseRequest
 * 
 * Validation pour la création d'un verset
 */
class StoreVerseRequest extends FormRequest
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
            'arabic' => 'required|string',
            'translation' => 'nullable|string',
            'verse_number' => 'nullable|integer|min:1',
            'order' => 'nullable|integer|min:0',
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
            'arabic.required' => 'Le texte arabe est requis.',
            'verse_number.integer' => 'Le numéro de verset doit être un nombre entier.',
            'verse_number.min' => 'Le numéro de verset doit être supérieur à 0.',
            'order.integer' => 'L\'ordre doit être un nombre entier.',
            'order.min' => 'L\'ordre doit être supérieur ou égal à 0.',
        ];
    }
}

