<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Course\StoreCourseRequest;
use App\Http\Requests\Course\UpdateCourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * CourseController
 * 
 * Gestion des cours
 */
class CourseController extends Controller
{
    /**
     * Display a listing of courses.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Course::with(['instructor', 'category']);

        // Filter published courses for non-admin users
        if (!$request->user() || !$request->user()->isAdmin()) {
            $query->published();
        }

        // Filter by category
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filter by level
        if ($request->has('level')) {
            $query->where('level', $request->level);
        }

        // Filter featured courses
        if ($request->has('featured')) {
            $query->featured();
        }

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Pagination
        $perPage = $request->get('per_page', 15);
        $courses = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => CourseResource::collection($courses->items()),
            'meta' => [
                'current_page' => $courses->currentPage(),
                'last_page' => $courses->lastPage(),
                'per_page' => $courses->perPage(),
                'total' => $courses->total(),
            ],
        ]);
    }

    /**
     * Store a newly created course.
     *
     * @param StoreCourseRequest $request
     * @return JsonResponse
     */
    public function store(StoreCourseRequest $request): JsonResponse
    {
        try {
            $data = $request->validated();
            
            // Generate slug if not provided
            if (empty($data['slug'])) {
                $data['slug'] = Str::slug($data['title']);
            }

            // Set instructor to current user
            $data['instructor_id'] = $request->user()->id;

            $course = Course::create($data);

            $course->load(['instructor', 'category']);

            return response()->json([
                'success' => true,
                'message' => 'Cours créé avec succès.',
                'data' => new CourseResource($course),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du cours.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified course.
     *
     * @param Course $course
     * @return JsonResponse
     */
    public function show(Course $course): JsonResponse
    {
        $course->load(['instructor', 'category', 'lessons.verses']);

        return response()->json([
            'success' => true,
            'data' => new CourseResource($course),
        ]);
    }

    /**
     * Update the specified course.
     *
     * @param UpdateCourseRequest $request
     * @param Course $course
     * @return JsonResponse
     */
    public function update(UpdateCourseRequest $request, Course $course): JsonResponse
    {
        // Check if user is the instructor or admin
        if ($course->instructor_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Vous n\'êtes pas autorisé à modifier ce cours.',
            ], 403);
        }

        try {
            $data = $request->validated();

            // Generate slug if title is updated and slug is not provided
            if (isset($data['title']) && empty($data['slug'])) {
                $data['slug'] = Str::slug($data['title']);
            }

            $course->update($data);
            $course->load(['instructor', 'category']);

            return response()->json([
                'success' => true,
                'message' => 'Cours mis à jour avec succès.',
                'data' => new CourseResource($course),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du cours.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove the specified course.
     *
     * @param Request $request
     * @param Course $course
     * @return JsonResponse
     */
    public function destroy(Request $request, Course $course): JsonResponse
    {
        // Check if user is the instructor or admin
        if ($course->instructor_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Vous n\'êtes pas autorisé à supprimer ce cours.',
            ], 403);
        }

        try {
            $course->delete();

            return response()->json([
                'success' => true,
                'message' => 'Cours supprimé avec succès.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du cours.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
