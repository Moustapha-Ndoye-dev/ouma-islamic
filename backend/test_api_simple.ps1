# Script de test complet pour l'API Ouma Islamic Academy (PowerShell)
# Usage: .\test_api_simple.ps1 [base_url]

param(
    [string]$BaseUrl = "http://localhost:8000/api/v1"
)

$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# Compteurs
$script:TotalTests = 0
$script:PassedTests = 0
$script:FailedTests = 0

# Fonction pour afficher les résultats
function Print-Result {
    param(
        [string]$TestName,
        [string]$Status,
        [string]$Response = ""
    )
    
    $script:TotalTests++
    
    if ($Status -eq "PASS") {
        Write-Host "[PASS] $TestName" -ForegroundColor Green
        $script:PassedTests++
    } else {
        Write-Host "[FAIL] $TestName" -ForegroundColor Red
        if ($Response) {
            Write-Host "  Error: $Response" -ForegroundColor Red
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
                $response = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -Body $Data -ErrorAction Stop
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
            try {
                $reader = New-Object System.IO.StreamReader($errorResponse.GetResponseStream())
                $responseBody = $reader.ReadToEnd()
                Print-Result $TestName "FAIL" $responseBody
            } catch {
                Print-Result $TestName "FAIL" $_.Exception.Message
            }
        } else {
            Print-Result $TestName "FAIL" $_.Exception.Message
        }
        return $null
    }
}

Write-Host "=========================================="
Write-Host "  API Tests - Ouma Islamic Academy"
Write-Host "=========================================="
Write-Host "Base URL: $BaseUrl"
Write-Host ""

# Variables
$StudentToken = $null
$TeacherToken = $null
$AdminToken = $null
$CategoryId = $null
$CourseId = $null
$LessonId = $null

# 1. AUTHENTIFICATION
Write-Host "1. Authentication Tests" -ForegroundColor Yellow
Write-Host "----------------------------------------"

# Register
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
    }
} catch {
    Print-Result "Register" "FAIL" $_.Exception.Message
    # Try login with existing account
    $loginData = @{
        email = "student@example.com"
        password = "password"
    } | ConvertTo-Json
    
    try {
        $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/login" -Method Post -Headers @{"Content-Type"="application/json"; "Accept"="application/json"} -Body $loginData
        $StudentToken = $loginResponse.data.token
    } catch {}
}

# Login Teacher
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

if ($StudentToken) {
    Test-Route "GET" "/me" -Token $StudentToken -TestName "Get Me"
}

Write-Host ""

# 2. CATEGORIES (Public)
Write-Host "2. Categories Tests (Public)" -ForegroundColor Yellow
Write-Host "----------------------------------------"
Test-Route "GET" "/categories" -TestName "List Categories"
Test-Route "GET" "/categories/1" -TestName "Get Category"
Write-Host ""

# 3. CATEGORIES (Admin)
if ($AdminToken) {
    Write-Host "3. Categories Tests (Admin)" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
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

# 4. COURSES (Public)
Write-Host "4. Courses Tests (Public)" -ForegroundColor Yellow
Write-Host "----------------------------------------"
Test-Route "GET" "/courses" -TestName "List Courses"
Test-Route "GET" "/courses/1" -TestName "Get Course"
Write-Host ""

# 5. COURSES (Teacher)
if ($TeacherToken) {
    Write-Host "5. Courses Tests (Teacher)" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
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
    
    if ($CourseId) {
        $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
        $updateCourseData = @{
            title = "Updated Course $timestamp"
        } | ConvertTo-Json
        Test-Route "PUT" "/courses/$CourseId" -Data $updateCourseData -Token $TeacherToken -TestName "Update Course"
    }
    
    Write-Host ""
}

# 6. LESSONS
if ($TeacherToken -and $CourseId) {
    Write-Host "6. Lessons Tests" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/lessons?course_id=$CourseId" -Token $TeacherToken -TestName "List Lessons"
    
    $lessonData = @{
        course_id = $CourseId
        title = "Test Lesson"
        description = "Test Description"
    } | ConvertTo-Json
    
    $createLessonResponse = Test-Route "POST" "/lessons" -Data $lessonData -Token $TeacherToken -TestName "Create Lesson"
    if ($createLessonResponse -and $createLessonResponse.data) {
        $LessonId = $createLessonResponse.data.id
    }
    
    if ($LessonId) {
        Test-Route "GET" "/lessons/$LessonId" -Token $TeacherToken -TestName "Get Lesson"
    }
    
    Write-Host ""
}

# 7. VERSES
if ($TeacherToken -and $LessonId) {
    Write-Host "7. Verses Tests" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/verses?lesson_id=$LessonId" -Token $TeacherToken -TestName "List Verses"
    
    $verseData = @{
        lesson_id = $LessonId
        arabic = "Test Arabic"
        translation = "Test Translation"
    } | ConvertTo-Json
    
    Test-Route "POST" "/verses" -Data $verseData -Token $TeacherToken -TestName "Create Verse"
    
    Write-Host ""
}

# 8. ENROLLMENTS
if ($StudentToken -and $CourseId) {
    Write-Host "8. Enrollments Tests" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/enrollments" -Token $StudentToken -TestName "List Enrollments"
    Test-Route "POST" "/courses/$CourseId/enroll" -Token $StudentToken -TestName "Enroll in Course"
    
    Write-Host ""
}

# 9. PROGRESS
if ($StudentToken -and $LessonId) {
    Write-Host "9. Progress Tests" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/lesson-progress?lesson_id=$LessonId" -Token $StudentToken -TestName "List Progress"
    
    $progressData = @{
        lesson_id = $LessonId
        progress_percentage = 50
    } | ConvertTo-Json
    
    Test-Route "POST" "/lesson-progress" -Data $progressData -Token $StudentToken -TestName "Create Progress"
    
    if ($CourseId) {
        Test-Route "GET" "/courses/$CourseId/completion" -Token $StudentToken -TestName "Get Course Completion"
    }
    
    Write-Host ""
}

# 10. USERS (Admin)
if ($AdminToken) {
    Write-Host "10. Users Tests (Admin)" -ForegroundColor Yellow
    Write-Host "----------------------------------------"
    
    Test-Route "GET" "/users" -Token $AdminToken -TestName "List Users"
    Test-Route "GET" "/users/1" -Token $AdminToken -TestName "Get User"
    
    Write-Host ""
}

# SUMMARY
Write-Host "=========================================="
Write-Host "  Test Summary"
Write-Host "=========================================="
Write-Host "Total: $script:TotalTests"
Write-Host "Passed: $script:PassedTests" -ForegroundColor Green
Write-Host "Failed: $script:FailedTests" -ForegroundColor Red

if ($script:FailedTests -eq 0) {
    Write-Host "All tests passed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "Some tests failed." -ForegroundColor Red
    exit 1
}

