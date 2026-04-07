<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\FileUploadController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\LessonProgressController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\QuranController;
use App\Http\Controllers\Api\QuranVerseProgressController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VerseController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Toutes les routes sont prefixees par /api/v1.
| Les routes publiques sont accessibles sans authentification.
| Les routes protegees requierent un token Bearer via Laravel Sanctum.
|
*/

// =========================================================================
// Routes publiques (aucune authentification requise)
// =========================================================================
Route::prefix('v1')->group(function () {

    // Authentification
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Catalogue public (lecture seule)
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{category}', [CategoryController::class, 'show']);
    Route::get('/courses', [CourseController::class, 'index']);
    Route::get('/courses/{course}', [CourseController::class, 'show']);

    // Coran public (lecture seule)
    Route::get('/quran/surahs', [QuranController::class, 'index']);
    Route::get('/quran/surahs/{surah}', [QuranController::class, 'show']);
    Route::get('/quran/surahs/{surah}/verses', [QuranController::class, 'verses']);
    Route::get('/quran/surahs/{surah}/verses/{verse}', [QuranController::class, 'verse']);
});

// =========================================================================
// Routes protegees (token Bearer requis via auth:sanctum)
// =========================================================================
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {

    // --- Authentification ---
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // --- Utilisateurs ---
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::put('/users/{user}', [UserController::class, 'update']);

    // --- Cours (CRUD pour admins/teachers) ---
    Route::post('/courses', [CourseController::class, 'store']);
    Route::put('/courses/{course}', [CourseController::class, 'update']);
    Route::delete('/courses/{course}', [CourseController::class, 'destroy']);
    Route::post('/courses/{course}/start', [CourseController::class, 'start']);

    // --- Categories (CRUD pour admins) ---
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{category}', [CategoryController::class, 'update']);
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

    // --- Lecons (CRUD pour admins/teachers) ---
    Route::get('/lessons', [LessonController::class, 'index']);
    Route::post('/lessons', [LessonController::class, 'store']);
    Route::get('/lessons/{lesson}', [LessonController::class, 'show']);
    Route::put('/lessons/{lesson}', [LessonController::class, 'update']);
    Route::delete('/lessons/{lesson}', [LessonController::class, 'destroy']);

    // --- Versets (CRUD pour admins/teachers) ---
    Route::get('/verses', [VerseController::class, 'index']);
    Route::post('/verses', [VerseController::class, 'store']);
    Route::get('/verses/{verse}', [VerseController::class, 'show']);
    Route::put('/verses/{verse}', [VerseController::class, 'update']);
    Route::delete('/verses/{verse}', [VerseController::class, 'destroy']);

    // --- Inscriptions (enrollments) ---
    Route::get('/enrollments', [EnrollmentController::class, 'index']);
    Route::post('/enroll', [EnrollmentController::class, 'store']);
    Route::post('/courses/{course}/enroll', [EnrollmentController::class, 'store']);
    Route::get('/enrollments/{enrollment}', [EnrollmentController::class, 'show']);
    Route::put('/enrollments/{enrollment}', [EnrollmentController::class, 'update']);
    Route::delete('/enrollments/{enrollment}', [EnrollmentController::class, 'destroy']);

    // --- Progression des lecons ---
    Route::get('/lesson-progress', [LessonProgressController::class, 'index']);
    Route::post('/lesson-progress', [LessonProgressController::class, 'store']);
    Route::get('/lesson-progress/{lessonProgress}', [LessonProgressController::class, 'show']);
    Route::put('/lesson-progress/{lessonProgress}', [LessonProgressController::class, 'update']);
    Route::post('/lesson-progress/{lessonProgress}/complete', [LessonProgressController::class, 'markCompleted']);
    Route::get('/courses/{course}/completion', [LessonProgressController::class, 'getCourseCompletion']);

    // --- Memorisation du Coran (progression verset par verset) ---
    Route::get('/quran-verse-progress', [QuranVerseProgressController::class, 'index']);
    Route::post('/quran-verses/{verse}/memorize', [QuranVerseProgressController::class, 'markAsMemorized']);
    Route::post('/quran-verses/{verse}/recite', [QuranVerseProgressController::class, 'markAsRecited']);
    Route::get('/courses/{course}/quran-stats', [QuranVerseProgressController::class, 'getStats']);

    // --- Upload de fichiers ---
    Route::post('/upload/image', [FileUploadController::class, 'uploadImage']);
    Route::post('/upload/video', [FileUploadController::class, 'uploadVideo']);
    Route::post('/upload/audio', [FileUploadController::class, 'uploadAudio']);
    Route::delete('/upload/{file}', [FileUploadController::class, 'deleteFile'])->where('file', '.*');

    // --- Notifications ---
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
});
