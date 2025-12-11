<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EnrollmentResource;
use App\Models\Course;
use App\Models\Enrollment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * EnrollmentController
 * 
 * Gestion des inscriptions aux cours
 */
class EnrollmentController extends Controller
{
    /**
     * Display a listing of enrollments.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Enrollment::with(['user', 'course']);

        // Filter by user (for students, show only their enrollments)
        if ($request->user()->isStudent()) {
            $query->where('user_id', $request->user()->id);
        } elseif ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by course
        if ($request->has('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $enrollments = $query->get();

        return response()->json([
            'success' => true,
            'data' => EnrollmentResource::collection($enrollments),
        ]);
    }

    /**
     * Enroll in a course.
     *
     * @param Request $request
     * @param Course $course
     * @return JsonResponse
     */
    public function store(Request $request, Course $course): JsonResponse
    {
        // Only students can enroll
        if (!$request->user()->isStudent()) {
            return response()->json([
                'success' => false,
                'message' => 'Seuls les étudiants peuvent s\'inscrire à un cours.',
            ], 403);
        }

        // Check if already enrolled
        $existingEnrollment = Enrollment::where('user_id', $request->user()->id)
            ->where('course_id', $course->id)
            ->first();

        if ($existingEnrollment) {
            return response()->json([
                'success' => false,
                'message' => 'Vous êtes déjà inscrit à ce cours.',
            ], 409);
        }

        try {
            $enrollment = Enrollment::create([
                'user_id' => $request->user()->id,
                'course_id' => $course->id,
                'status' => 'active',
                'enrolled_at' => now(),
            ]);

            // Update course students count
            $course->increment('students_count');

            $enrollment->load(['user', 'course']);

            return response()->json([
                'success' => true,
                'message' => 'Inscription au cours réussie.',
                'data' => new EnrollmentResource($enrollment),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'inscription au cours.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified enrollment.
     *
     * @param Enrollment $enrollment
     * @return JsonResponse
     */
    public function show(Enrollment $enrollment): JsonResponse
    {
        $enrollment->load(['user', 'course']);

        return response()->json([
            'success' => true,
            'data' => new EnrollmentResource($enrollment),
        ]);
    }

    /**
     * Update enrollment status.
     *
     * @param Request $request
     * @param Enrollment $enrollment
     * @return JsonResponse
     */
    public function update(Request $request, Enrollment $enrollment): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:active,completed,cancelled',
        ]);

        try {
            $enrollment->update([
                'status' => $request->status,
                'completed_at' => $request->status === 'completed' ? now() : null,
            ]);

            $enrollment->load(['user', 'course']);

            return response()->json([
                'success' => true,
                'message' => 'Statut de l\'inscription mis à jour.',
                'data' => new EnrollmentResource($enrollment),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'inscription.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cancel enrollment.
     *
     * @param Request $request
     * @param Enrollment $enrollment
     * @return JsonResponse
     */
    public function destroy(Request $request, Enrollment $enrollment): JsonResponse
    {
        // Check if user owns the enrollment or is admin
        if ($enrollment->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Vous n\'êtes pas autorisé à annuler cette inscription.',
            ], 403);
        }

        try {
            $course = $enrollment->course;
            $enrollment->delete();

            // Update course students count
            $course->decrement('students_count');

            return response()->json([
                'success' => true,
                'message' => 'Inscription annulée avec succès.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'annulation de l\'inscription.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
