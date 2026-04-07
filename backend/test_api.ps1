# Script de test complet pour l'API Ouma Islamic Academy (PowerShell)
# Usage: .\test_api.ps1 [base_url]

param(
    [string]$BaseUrl = "http://localhost:8000/api/v1"
)

$ErrorActionPreference = "Continue"

# Compteurs
$script:TotalTests = 0
$script:PassedTests = 0
$script:FailedTests = 0

# Fonction pour afficher les resultats
function Print-Result {
    param(
        [string]$TestName,
        [string]$Status,
        [string]$Response = ""
    )
    
    $script:TotalTests++
    
    if ($Status -eq "PASS") {
        Write-Host "✓ $TestName" -ForegroundColor Green
        $script:PassedTests++
    } else {
        Write-Host "✗ $TestName" -ForegroundColor Red
        if ($Response) {
            Write-Host "  Response: $Response" -ForegroundColor Red
        }
        $script:FailedTests++
    }
}

# Fonction pour tester une route
function Test-Route {
    param(
        [string]$Method,
        [string]$Endpoint,
        [string]$Data = $null,
        [string]$Token = $null,
        [string]$TestName
    )
    
    $headers = @{
        "Content-Type" = "application/json"
        "Accept" = "application/json"
    }
    
    if ($Token) {
        $headers["Authorization"] = "Bearer $Token"
    }
    
    try {
        $uri = "$BaseUrl$Endpoint"
        
        if ($Method -eq "GET") {
            $response = Invoke-RestMethod -Uri $uri -Method Get -Headers $headers -ErrorAction Stop
            Print-Result $TestName "PASS"
            return $response
        }
        elseif ($Method -eq "POST") {
            if ($Data) {
                $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($Data)
                $response = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -Body $bodyBytes -ContentType "application/json; charset=utf-8" -ErrorAction Stop
            } else {
                $response = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -ErrorAction Stop
            }
            Print-Result $TestName "PASS"
            return $response
        }
        elseif ($Method -eq "PUT") {
            $response = Invoke-RestMethod -Uri $uri -Method Put -Headers $headers -Body $Data -ErrorAction Stop
            Print-Result $TestName "PASS"
            return $response
        }
        elseif ($Method -eq "DELETE") {
            $response = Invoke-RestMethod -Uri $uri -Method Delete -Headers $headers -ErrorAction Stop
            Print-Result $TestName "PASS"
            return $response
        }
    }
    catch {
        $errorResponse = $_.Exception.Response
        if ($errorResponse) {
            $reader = New-Object System.IO.StreamReader($errorResponse.GetResponseStream())
            $responseBody = $reader.ReadToEnd()
            Print-Result $TestName "FAIL" $responseBody
        } else {
            Print-Result $TestName "FAIL" $_.Exception.Message
        }
        return $null
    }
}

Write-Host "=========================================="
Write-Host "  Tests API - Ouma Islamic Academy"
Write-Host "=========================================="
Write-Host "Base URL: $BaseUrl"
Write-Host ""

# Variables pour stocker les IDs
$StudentToken = $null
$TeacherToken = $null
$AdminToken = $null
$CategoryId = $null
$CourseId = $null
$LessonId = $null
$EnrollmentId = $null
$ProgressId = $null

# ============================================
# 1. AUTHENTIFICATION
# ============================================
Write-Host "1. Tests d'Authentification" -ForegroundColor Yellow
Write-Host "----------------------------------------"

# Register
Write-Host "Test: Register"
$timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$registerData = @{
    first_name = "Test"
    last_name = "User"
    email = "test$timestamp@example.com"
    password = "password123"
    password_confirmation = "password123"
    role = "student"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "$BaseUrl/register" -Method Post -Headers @{"Content-Type"="application/json"; "Accept"="application/json"} -Body $registerData
    if ($registerResponse.success) {
        $StudentToken = $registerResponse.data.token
        Print-Result "Register" "PASS"
    } else {
        Print-Result "Register" "FAIL" ($registerResponse | ConvertTo-Json)
    }
} catch {
    Print-Result "Register" "FAIL" $_.Exception.Message
    # Essayer de se connecter avec un compte existant
    Write-Host "Tentative de login avec compte existant..."
    $loginData = @{
        email = "student@example.com"
        password = "password"
    } | ConvertTo-Json
    
    try {
        $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/login" -Method Post -Headers @{"Content-Type"="application/json"; "Accept"="application/json"} -Body $loginData
        $StudentToken = $loginResponse.data.token
    } catch {
        Write-Host "Impossible de se connecter en tant qu'etudiant" -ForegroundColor Red
    }
}

# Login Teacher
Write-Host "Test: Login Teacher"
$teacherLogin = @{
    email = "ahmed@ouma.islamic"
    password = "password"
} | ConvertTo-Json

try {
    $teacherResponse = Invoke-RestMethod -Uri "$BaseUrl/login" -Method Post -Headers @{"Content-Type"="application/json"; "Accept"="application/json"} -Body $teacherLogin
    $TeacherToken = $teacherResponse.data.token
    Print-Result "Login Teacher" "PASS"
} catch {
    Print-Result "Login Teacher" "FAIL" $_.Exception.Message
}

# Login Admin
Write-Host "Test: Login Admin"
$adminLogin = @{
    email = "admin@ouma.islamic"
    password = "password"
} | ConvertTo-Json

try {
    $adminResponse = Invoke-RestMethod -Uri "$BaseUrl/login" -Method Post -Headers @{"Content-Type"="application/json"; "Accept"="application/json"} -Body $adminLogin
    $AdminToken = $adminResponse.data.token
    Print-Result "Login Admin" "PASS"
} catch {
    Print-Result "Login Admin" "FAIL" $_.Exception.Message
}

# Me
if ($StudentToken) {
    Test-Route "GET" "/me" -Token $StudentToken -TestName "Get Me (Student)"
}

Write-Host ""

# ============================================
# 2. CATeGORIES (Public)
# ============================================
Write-Host "2. Tests Categories (Public)" -ForegroundColor Yellow
Write-Host "----------------------------------------"

Test-Route "GET" "/categories" -TestName "List Categories"
Test-Route "GET" "/categories/1" -TestName "Get Category"

Write-Host ""

# ============================================
# 3. CATeGORIES (Admin)
# ============================================
if ($AdminToken) {
    Write-Host "3. Tests Categories (Admin)" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    # Create Category
    $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $categoryData = @{
        name = "Test Category $timestamp"
        description = "Test Description"
        is_active = $true
    } | ConvertTo-Json
    
    $createCatResponse = Test-Route "POST" "/categories" -Data $categoryData -Token $AdminToken -TestName "Create Category"
    if ($createCatResponse -and $createCatResponse.data) {
        $CategoryId = $createCatResponse.data.id
    }
    
    # Update Category
    if ($CategoryId) {
        $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
        $updateCatData = @{
            name = "Updated Category $timestamp"
            slug = "updated-category-$timestamp"
        } | ConvertTo-Json
        Test-Route "PUT" "/categories/$CategoryId" -Data $updateCatData -Token $AdminToken -TestName "Update Category"
    }
    
    Write-Host ""
}

# ============================================
# 4. COURS (Public)
# ============================================
Write-Host "4. Tests Cours (Public)" -ForegroundColor Yellow
Write-Host "----------------------------------------"

Test-Route "GET" "/courses" -TestName "List Courses"
Test-Route "GET" "/courses/1" -TestName "Get Course"

Write-Host ""

# ============================================
# 5. COURS (Teacher/Admin)
# ============================================
if ($TeacherToken) {
    Write-Host "5. Tests Cours (Teacher)" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    # Create Course
    $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $courseData = @{
        title = "Test Course $timestamp"
        description = "Test Description"
        category_id = 1
        level = "Débutant"
        is_published = $true
    } | ConvertTo-Json
    
    $createCourseResponse = Test-Route "POST" "/courses" -Data $courseData -Token $TeacherToken -TestName "Create Course"
    if ($createCourseResponse -and $createCourseResponse.data) {
        $CourseId = $createCourseResponse.data.id
    }
    
    # Update Course
    if ($CourseId) {
        $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
        $updateCourseData = @{
            title = "Updated Course $timestamp"
        } | ConvertTo-Json
        Test-Route "PUT" "/courses/$CourseId" -Data $updateCourseData -Token $TeacherToken -TestName "Update Course"
    }
    
    Write-Host ""
}

# ============================================
# 6. LEcONS
# ============================================
if ($TeacherToken -and $CourseId) {
    Write-Host "6. Tests Lecons" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/lessons?course_id=$CourseId" -Token $TeacherToken -TestName "List Lessons"
    
    # Create Lesson
    $lessonData = @{
        course_id = $CourseId
        title = "Test Lesson"
        description = "Test Description"
    } | ConvertTo-Json
    
    $createLessonResponse = Test-Route "POST" "/lessons" -Data $lessonData -Token $TeacherToken -TestName "Create Lesson"
    if ($createLessonResponse -and $createLessonResponse.data) {
        $LessonId = $createLessonResponse.data.id
    }
    
    # Get Lesson
    if ($LessonId) {
        Test-Route "GET" "/lessons/$LessonId" -Token $TeacherToken -TestName "Get Lesson"
    }
    
    Write-Host ""
}

# ============================================
# 7. VERSETS
# ============================================
if ($TeacherToken -and $LessonId) {
    Write-Host "7. Tests Versets" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/verses?lesson_id=$LessonId" -Token $TeacherToken -TestName "List Verses"
    
    # Create Verse
    $verseData = @{
        lesson_id = $LessonId
        arabic = "بِسْمِ اللَّهِ"
        translation = 'Au nom d''Allah'
    } | ConvertTo-Json -Compress
    
    $createVerseResponse = Test-Route "POST" "/verses" -Data $verseData -Token $TeacherToken -TestName "Create Verse"
    if ($createVerseResponse -and $createVerseResponse.data) {
        $VerseId = $createVerseResponse.data.id
    }
    
    Write-Host ""
}

# ============================================
# 8. INSCRIPTIONS
# ============================================
if ($StudentToken -and $CourseId) {
    Write-Host "8. Tests Inscriptions" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/enrollments" -Token $StudentToken -TestName "List Enrollments"
    
    # Enroll in Course
    $enrollResponse = Test-Route "POST" "/courses/$CourseId/enroll" -Token $StudentToken -TestName "Enroll in Course"
    if ($enrollResponse -and $enrollResponse.data) {
        $EnrollmentId = $enrollResponse.data.id
    }
    
    # Get Enrollment
    if ($EnrollmentId) {
        Test-Route "GET" "/enrollments/$EnrollmentId" -Token $StudentToken -TestName "Get Enrollment"
    }
    
    Write-Host ""
}

# ============================================
# 9. PROGRESSION
# ============================================
if ($StudentToken -and $LessonId) {
    Write-Host "9. Tests Progression" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/lesson-progress?lesson_id=$LessonId" -Token $StudentToken -TestName "List Progress"
    
    # Create/Update Progress
    $progressData = @{
        lesson_id = $LessonId
        progress_percentage = 50
    } | ConvertTo-Json
    
    $createProgressResponse = Test-Route "POST" "/lesson-progress" -Data $progressData -Token $StudentToken -TestName "Create Progress"
    if ($createProgressResponse -and $createProgressResponse.data) {
        $ProgressId = $createProgressResponse.data.id
    }
    
    # Get Course Completion
    if ($CourseId) {
        Test-Route "GET" "/courses/$CourseId/completion" -Token $StudentToken -TestName "Get Course Completion"
    }
    
    Write-Host ""
}

# ============================================
# 10. UTILISATEURS (Admin)
# ============================================
if ($AdminToken) {
    Write-Host "10. Tests Utilisateurs (Admin)" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/users" -Token $AdminToken -TestName "List Users"
    Test-Route "GET" "/users/1" -Token $AdminToken -TestName "Get User"
    
    Write-Host ""
}

# ============================================
# ReSUMe
# ============================================
Write-Host "=========================================="
Write-Host "  Resume des Tests"
Write-Host "=========================================="
Write-Host "Total: $script:TotalTests"
Write-Host "Passes: $script:PassedTests" -ForegroundColor Green
Write-Host "echoues: $script:FailedTests" -ForegroundColor Red

if ($script:FailedTests -eq 0) {
    Write-Host "Tous les tests sont passes !" -ForegroundColor Green
    exit 0
} else {
    Write-Host "Certains tests ont echoue." -ForegroundColor Red
    exit 1
}


