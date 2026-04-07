<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Lesson\StoreLessonRequest;
use App\Http\Requests\Lesson\UpdateLessonRequest;
use App\Http\Resources\LessonResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * LessonController - CRUD des lecons composant les cours.
 *
 * Regles d'acces (via LessonPolicy) :
 * - Lecture : tous les utilisateurs
 * - Ecriture : admin ou instructeur du cours parent
 */
class LessonController extends Controller
{
    use ApiResponseTrait;


    /**
     * Afficher une lecon avec ses relations.
     *
     * @param  Lesson $lesson
     * @return JsonResponse
     */
    public function show(Lesson $lesson): JsonResponse
    {
        $lesson->load(['course', 'verses']);

        return $this->success(new LessonResource($lesson));
    }


}
