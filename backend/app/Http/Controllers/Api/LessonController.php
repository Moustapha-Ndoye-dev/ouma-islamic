<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Lesson\StoreLessonRequest;
use App\Http\Requests\Lesson\UpdateLessonRequest;
use App\Http\Resources\LessonResource;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * LessonController
 * 
 * Gestion des leçons
 */
class LessonController extends Controller
{
    /**
     * Display a listing of lessons.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Lesson::query();

        // Filter by course
        if ($request->has('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        // Order by order field
        $query->orderBy('order');

        $lessons = $query->get();

        return response()->json([
            'success' => true,
            'data' => LessonResource::collection($lessons),
        ]);
    }

    /**
     * Store a newly created lesson.
     *
     * @param StoreLessonRequest $request
     * @return JsonResponse
     */
    public function store(StoreLessonRequest $request): JsonResponse
    {
        try {
            // Check if user is the instructor of the course or admin
            $course = \App\Models\Course::findOrFail($request->course_id);
            if ($course->instructor_id !== $request->user()->id && !$request->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous n\'êtes pas autorisé à créer une leçon pour ce cours.',
                ], 403);
            }

            $data = $request->validated();
            
            // Generate slug if not provided
            if (empty($data['slug']) && isset($data['title'])) {
                $data['slug'] = \Illuminate\Support\Str::slug($data['title']);
            }

            // Set order if not provided
            if (!isset($data['order'])) {
                $maxOrder = Lesson::where('course_id', $request->course_id)->max('order') ?? 0;
                $data['order'] = $maxOrder + 1;
            }

            $lesson = Lesson::create($data);
            $lesson->load(['course', 'verses']);

            return response()->json([
                'success' => true,
                'message' => 'Leçon créée avec succès.',
                'data' => new LessonResource($lesson),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la leçon.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified lesson.
     *
     * @param Lesson $lesson
     * @return JsonResponse
     */
    public function show(Lesson $lesson): JsonResponse
    {
        $lesson->load(['course', 'verses']);

        return response()->json([
            'success' => true,
            'data' => new LessonResource($lesson),
        ]);
    }

    /**
     * Update the specified lesson.
     *
     * @param UpdateLessonRequest $request
     * @param Lesson $lesson
     * @return JsonResponse
     */
    public function update(UpdateLessonRequest $request, Lesson $lesson): JsonResponse
    {
        try {
            // Check if user is the instructor of the course or admin
            $course = $lesson->course;
            if ($course->instructor_id !== $request->user()->id && !$request->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous n\'êtes pas autorisé à modifier cette leçon.',
                ], 403);
            }

            $data = $request->validated();

            // Generate slug if title is updated and slug is not provided
            if (isset($data['title']) && empty($data['slug'])) {
                $data['slug'] = \Illuminate\Support\Str::slug($data['title']);
            }

            $lesson->update($data);
            $lesson->load(['course', 'verses']);

            return response()->json([
                'success' => true,
                'message' => 'Leçon mise à jour avec succès.',
                'data' => new LessonResource($lesson),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de la leçon.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove the specified lesson.
     *
     * @param Request $request
     * @param Lesson $lesson
     * @return JsonResponse
     */
    public function destroy(Request $request, Lesson $lesson): JsonResponse
    {
        try {
            // Check if user is the instructor of the course or admin
            $course = $lesson->course;
            if ($course->instructor_id !== $request->user()->id && !$request->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous n\'êtes pas autorisé à supprimer cette leçon.',
                ], 403);
            }

            $lesson->delete();

            return response()->json([
                'success' => true,
                'message' => 'Leçon supprimée avec succès.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de la leçon.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
