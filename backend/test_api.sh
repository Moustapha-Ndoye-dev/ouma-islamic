#!/bin/bash

# Script de test complet pour l'API Ouma Islamic Academy
# Usage: ./test_api.sh [base_url]

BASE_URL="${1:-http://localhost:8000/api/v1}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Compteurs
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Fonction pour afficher les résultats
print_result() {
    local test_name=$1
    local status=$2
    local response=$3
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if [ "$status" = "PASS" ]; then
        echo -e "${GREEN}✓${NC} $test_name"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}✗${NC} $test_name"
        echo -e "${RED}  Response: $response${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
}

# Fonction pour tester une route
test_route() {
    local method=$1
    local endpoint=$2
    local data=$3
    local token=$4
    local test_name=$5
    
    local headers=(-H "Content-Type: application/json" -H "Accept: application/json")
    if [ -n "$token" ]; then
        headers+=(-H "Authorization: Bearer $token")
    fi
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL$endpoint" "${headers[@]}")
    elif [ "$method" = "POST" ]; then
        if [ -n "$data" ]; then
            response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" "${headers[@]}" -d "$data")
        else
            response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" "${headers[@]}")
        fi
    elif [ "$method" = "PUT" ]; then
        response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL$endpoint" "${headers[@]}" -d "$data")
    elif [ "$method" = "DELETE" ]; then
        response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL$endpoint" "${headers[@]}")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
        print_result "$test_name" "PASS" ""
    else
        print_result "$test_name" "FAIL" "$body"
    fi
    
    echo "$body"
}

echo "=========================================="
echo "  Tests API - Ouma Islamic Academy"
echo "=========================================="
echo "Base URL: $BASE_URL"
echo ""

# ============================================
# 1. AUTHENTIFICATION
# ============================================
echo -e "${YELLOW}1. Tests d'Authentification${NC}"
echo "----------------------------------------"

# Register
echo "Test: Register"
register_data='{"first_name":"Test","last_name":"User","email":"test'$(date +%s)'@example.com","password":"password123","password_confirmation":"password123","role":"student"}'
register_response=$(curl -s -X POST "$BASE_URL/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "$register_data")
register_success=$(echo "$register_response" | grep -o '"success":true' || echo "")
if [ -n "$register_success" ]; then
    STUDENT_TOKEN=$(echo "$register_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    print_result "Register" "PASS" ""
else
    print_result "Register" "FAIL" "$register_response"
    STUDENT_TOKEN=""
fi

# Login (si register a échoué, on essaie avec un compte existant)
if [ -z "$STUDENT_TOKEN" ]; then
    echo "Tentative de login avec compte existant..."
    login_data='{"email":"student@example.com","password":"password"}'
    login_response=$(curl -s -X POST "$BASE_URL/login" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -d "$login_data")
    STUDENT_TOKEN=$(echo "$login_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
fi

# Login Teacher
echo "Test: Login Teacher"
teacher_login='{"email":"teacher@example.com","password":"password"}'
teacher_response=$(curl -s -X POST "$BASE_URL/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "$teacher_login")
TEACHER_TOKEN=$(echo "$teacher_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
if [ -n "$TEACHER_TOKEN" ]; then
    print_result "Login Teacher" "PASS" ""
else
    print_result "Login Teacher" "FAIL" "$teacher_response"
fi

# Login Admin
echo "Test: Login Admin"
admin_login='{"email":"admin@example.com","password":"password"}'
admin_response=$(curl -s -X POST "$BASE_URL/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "$admin_login")
ADMIN_TOKEN=$(echo "$admin_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
if [ -n "$ADMIN_TOKEN" ]; then
    print_result "Login Admin" "PASS" ""
else
    print_result "Login Admin" "FAIL" "$admin_response"
fi

# Me
if [ -n "$STUDENT_TOKEN" ]; then
    test_route "GET" "/me" "" "$STUDENT_TOKEN" "Get Me (Student)"
fi

echo ""

# ============================================
# 2. CATÉGORIES (Public)
# ============================================
echo -e "${YELLOW}2. Tests Catégories (Public)${NC}"
echo "----------------------------------------"

test_route "GET" "/categories" "" "" "List Categories"
test_route "GET" "/categories/1" "" "" "Get Category"

echo ""

# ============================================
# 3. CATÉGORIES (Admin)
# ============================================
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}3. Tests Catégories (Admin)${NC}"
    echo "----------------------------------------"
    
    # Create Category
    category_data='{"name":"Test Category","description":"Test Description","is_active":true}'
    create_cat_response=$(curl -s -X POST "$BASE_URL/categories" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer $ADMIN_TOKEN" \
      -d "$category_data")
    CATEGORY_ID=$(echo "$create_cat_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    if [ -n "$CATEGORY_ID" ]; then
        print_result "Create Category" "PASS" ""
    else
        print_result "Create Category" "FAIL" "$create_cat_response"
    fi
    
    # Update Category
    if [ -n "$CATEGORY_ID" ]; then
        update_cat_data='{"name":"Updated Category"}'
        test_route "PUT" "/categories/$CATEGORY_ID" "$update_cat_data" "$ADMIN_TOKEN" "Update Category"
    fi
    
    echo ""
fi

# ============================================
# 4. COURS (Public)
# ============================================
echo -e "${YELLOW}4. Tests Cours (Public)${NC}"
echo "----------------------------------------"

test_route "GET" "/courses" "" "" "List Courses"
test_route "GET" "/courses/1" "" "" "Get Course"

echo ""

# ============================================
# 5. COURS (Teacher/Admin)
# ============================================
if [ -n "$TEACHER_TOKEN" ]; then
    echo -e "${YELLOW}5. Tests Cours (Teacher)${NC}"
    echo "----------------------------------------"
    
    # Create Course
    course_data='{"title":"Test Course","description":"Test Description","category_id":1,"level":"Débutant","is_published":true}'
    create_course_response=$(curl -s -X POST "$BASE_URL/courses" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer $TEACHER_TOKEN" \
      -d "$course_data")
    COURSE_ID=$(echo "$create_course_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    if [ -n "$COURSE_ID" ]; then
        print_result "Create Course" "PASS" ""
    else
        print_result "Create Course" "FAIL" "$create_course_response"
    fi
    
    # Update Course
    if [ -n "$COURSE_ID" ]; then
        update_course_data='{"title":"Updated Course"}'
        test_route "PUT" "/courses/$COURSE_ID" "$update_course_data" "$TEACHER_TOKEN" "Update Course"
    fi
    
    echo ""
fi

# ============================================
# 6. LEÇONS
# ============================================
if [ -n "$TEACHER_TOKEN" ] && [ -n "$COURSE_ID" ]; then
    echo -e "${YELLOW}6. Tests Leçons${NC}"
    echo "----------------------------------------"
    
    test_route "GET" "/lessons?course_id=$COURSE_ID" "" "$TEACHER_TOKEN" "List Lessons"
    
    # Create Lesson
    lesson_data="{\"course_id\":$COURSE_ID,\"title\":\"Test Lesson\",\"description\":\"Test Description\"}"
    create_lesson_response=$(curl -s -X POST "$BASE_URL/lessons" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer $TEACHER_TOKEN" \
      -d "$lesson_data")
    LESSON_ID=$(echo "$create_lesson_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    if [ -n "$LESSON_ID" ]; then
        print_result "Create Lesson" "PASS" ""
    else
        print_result "Create Lesson" "FAIL" "$create_lesson_response"
    fi
    
    # Get Lesson
    if [ -n "$LESSON_ID" ]; then
        test_route "GET" "/lessons/$LESSON_ID" "" "$TEACHER_TOKEN" "Get Lesson"
    fi
    
    echo ""
fi

# ============================================
# 7. VERSETS
# ============================================
if [ -n "$TEACHER_TOKEN" ] && [ -n "$LESSON_ID" ]; then
    echo -e "${YELLOW}7. Tests Versets${NC}"
    echo "----------------------------------------"
    
    test_route "GET" "/verses?lesson_id=$LESSON_ID" "" "$TEACHER_TOKEN" "List Verses"
    
    # Create Verse
    verse_data="{\"lesson_id\":$LESSON_ID,\"arabic\":\"بِسْمِ اللَّهِ\",\"translation\":\"Au nom d'Allah\"}"
    create_verse_response=$(curl -s -X POST "$BASE_URL/verses" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer $TEACHER_TOKEN" \
      -d "$verse_data")
    VERSE_ID=$(echo "$create_verse_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    if [ -n "$VERSE_ID" ]; then
        print_result "Create Verse" "PASS" ""
    else
        print_result "Create Verse" "FAIL" "$create_verse_response"
    fi
    
    echo ""
fi

# ============================================
# 8. INSCRIPTIONS
# ============================================
if [ -n "$STUDENT_TOKEN" ] && [ -n "$COURSE_ID" ]; then
    echo -e "${YELLOW}8. Tests Inscriptions${NC}"
    echo "----------------------------------------"
    
    test_route "GET" "/enrollments" "" "$STUDENT_TOKEN" "List Enrollments"
    
    # Enroll in Course
    enroll_response=$(curl -s -X POST "$BASE_URL/courses/$COURSE_ID/enroll" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer $STUDENT_TOKEN")
    ENROLLMENT_ID=$(echo "$enroll_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    if [ -n "$ENROLLMENT_ID" ]; then
        print_result "Enroll in Course" "PASS" ""
    else
        print_result "Enroll in Course" "FAIL" "$enroll_response"
    fi
    
    # Get Enrollment
    if [ -n "$ENROLLMENT_ID" ]; then
        test_route "GET" "/enrollments/$ENROLLMENT_ID" "" "$STUDENT_TOKEN" "Get Enrollment"
    fi
    
    echo ""
fi

# ============================================
# 9. PROGRESSION
# ============================================
if [ -n "$STUDENT_TOKEN" ] && [ -n "$LESSON_ID" ]; then
    echo -e "${YELLOW}9. Tests Progression${NC}"
    echo "----------------------------------------"
    
    test_route "GET" "/lesson-progress?lesson_id=$LESSON_ID" "" "$STUDENT_TOKEN" "List Progress"
    
    # Create/Update Progress
    progress_data="{\"lesson_id\":$LESSON_ID,\"progress_percentage\":50}"
    create_progress_response=$(curl -s -X POST "$BASE_URL/lesson-progress" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer $STUDENT_TOKEN" \
      -d "$progress_data")
    PROGRESS_ID=$(echo "$create_progress_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    if [ -n "$PROGRESS_ID" ]; then
        print_result "Create Progress" "PASS" ""
    else
        print_result "Create Progress" "FAIL" "$create_progress_response"
    fi
    
    # Get Course Completion
    if [ -n "$COURSE_ID" ]; then
        test_route "GET" "/courses/$COURSE_ID/completion" "" "$STUDENT_TOKEN" "Get Course Completion"
    fi
    
    echo ""
fi

# ============================================
# 10. UTILISATEURS (Admin)
# ============================================
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}10. Tests Utilisateurs (Admin)${NC}"
    echo "----------------------------------------"
    
    test_route "GET" "/users" "" "$ADMIN_TOKEN" "List Users"
    test_route "GET" "/users/1" "" "$ADMIN_TOKEN" "Get User"
    
    echo ""
fi

# ============================================
# RÉSUMÉ
# ============================================
echo "=========================================="
echo "  Résumé des Tests"
echo "=========================================="
echo "Total: $TOTAL_TESTS"
echo -e "${GREEN}Passés: $PASSED_TESTS${NC}"
echo -e "${RED}Échoués: $FAILED_TESTS${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}Tous les tests sont passés !${NC}"
    exit 0
else
    echo -e "${RED}Certains tests ont échoué.${NC}"
    exit 1
fi

