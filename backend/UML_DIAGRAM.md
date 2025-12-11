# 📐 Diagramme UML - Plateforme d'Étude Coranique

## Diagramme de Classes (Format PlantUML)

```plantuml
@startuml
!theme plain
skinparam classAttributeIconSize 0

package "Plateforme d'Étude Coranique" {
    
    class User {
        +id: bigint [PK]
        +first_name: string
        +last_name: string
        +email: string [UNIQUE]
        +password: string
        +role: enum [student, teacher, admin]
        +avatar: string [nullable]
        +is_active: boolean
        +email_verified_at: timestamp [nullable]
        +remember_token: string [nullable]
        +created_at: timestamp
        +updated_at: timestamp
        +deleted_at: timestamp [nullable]
    }
    
    class Category {
        +id: bigint [PK]
        +name: string
        +slug: string [UNIQUE]
        +description: text [nullable]
        +icon: string [nullable]
        +order: integer
        +is_active: boolean
        +created_at: timestamp
        +updated_at: timestamp
        +deleted_at: timestamp [nullable]
    }
    
    class Course {
        +id: bigint [PK]
        +title: string
        +slug: string [UNIQUE]
        +description: text
        +instructor_id: bigint [FK]
        +category_id: bigint [FK]
        +level: enum [Débutant, Intermédiaire, Avancé]
        +thumbnail: string [nullable]
        +duration: string [nullable]
        +lessons_count: integer
        +price: decimal [nullable]
        +rating: decimal [nullable]
        +students_count: integer
        +featured: boolean
        +is_published: boolean
        +created_at: timestamp
        +updated_at: timestamp
        +deleted_at: timestamp [nullable]
    }
    
    class Lesson {
        +id: bigint [PK]
        +course_id: bigint [FK]
        +title: string
        +slug: string [nullable]
        +description: text
        +content: text [nullable]
        +video_url: string [nullable]
        +audio_url: string [nullable]
        +duration: string [nullable]
        +order: integer
        +is_locked: boolean
        +created_at: timestamp
        +updated_at: timestamp
        +deleted_at: timestamp [nullable]
    }
    
    class Verse {
        +id: bigint [PK]
        +lesson_id: bigint [FK]
        +arabic: text
        +translation: text [nullable]
        +audio_url: string [nullable]
        +verse_number: integer [nullable]
        +order: integer
        +created_at: timestamp
        +updated_at: timestamp
    }
    
    class Enrollment {
        +id: bigint [PK]
        +user_id: bigint [FK]
        +course_id: bigint [FK]
        +status: enum [active, completed, cancelled]
        +enrolled_at: timestamp
        +completed_at: timestamp [nullable]
        +created_at: timestamp
        +updated_at: timestamp
    }
    
    class LessonProgress {
        +id: bigint [PK]
        +user_id: bigint [FK]
        +lesson_id: bigint [FK]
        +course_id: bigint [FK]
        +is_completed: boolean
        +progress_percentage: integer
        +started_at: timestamp [nullable]
        +completed_at: timestamp [nullable]
        +created_at: timestamp
        +updated_at: timestamp
    }
    
    class Subscription {
        +id: bigint [PK]
        +user_id: bigint [FK]
        +plan: enum [free, standard, premium]
        +price: decimal [nullable]
        +start_date: date
        +end_date: date [nullable]
        +status: enum [active, expired, cancelled]
        +payment_method: string [nullable]
        +transaction_id: string [nullable]
        +created_at: timestamp
        +updated_at: timestamp
    }
    
    ' Relations
    User "1" --> "*" Course : instructor
    User "1" --> "*" Enrollment : student
    User "1" --> "*" LessonProgress : tracks
    User "1" --> "*" Subscription : subscribes
    
    Category "1" --> "*" Course : contains
    
    Course "1" --> "*" Lesson : has
    Course "1" --> "*" Enrollment : enrolled_by
    
    Lesson "1" --> "*" Verse : contains
    Lesson "1" --> "*" LessonProgress : tracked_by
    
    Enrollment }o--|| User : belongs_to
    Enrollment }o--|| Course : enrolls_in
    
    LessonProgress }o--|| User : belongs_to
    LessonProgress }o--|| Lesson : tracks
    LessonProgress }o--|| Course : in_course
    
    Subscription }o--|| User : belongs_to
}

@enduml
```

## Diagramme Entité-Relation (Format Mermaid)

```mermaid
erDiagram
    USERS ||--o{ COURSES : "instructor (1:N)"
    USERS ||--o{ ENROLLMENTS : "student (1:N)"
    USERS ||--o{ LESSON_PROGRESS : "tracks (1:N)"
    USERS ||--o{ SUBSCRIPTIONS : "subscribes (1:N)"
    
    CATEGORIES ||--o{ COURSES : "contains (1:N)"
    
    COURSES ||--o{ LESSONS : "has (1:N)"
    COURSES ||--o{ ENROLLMENTS : "enrolled_by (1:N)"
    
    LESSONS ||--o{ VERSES : "contains (1:N)"
    LESSONS ||--o{ LESSON_PROGRESS : "tracked_by (1:N)"
    
    USERS {
        bigint id PK
        string first_name
        string last_name
        string email UK
        string password
        enum role
        string avatar
        boolean is_active
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    CATEGORIES {
        bigint id PK
        string name
        string slug UK
        text description
        string icon
        integer order
        boolean is_active
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    COURSES {
        bigint id PK
        string title
        string slug UK
        text description
        bigint instructor_id FK
        bigint category_id FK
        enum level
        string thumbnail
        string duration
        integer lessons_count
        decimal price
        decimal rating
        integer students_count
        boolean featured
        boolean is_published
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    LESSONS {
        bigint id PK
        bigint course_id FK
        string title
        string slug
        text description
        text content
        string video_url
        string audio_url
        string duration
        integer order
        boolean is_locked
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    VERSES {
        bigint id PK
        bigint lesson_id FK
        text arabic
        text translation
        string audio_url
        integer verse_number
        integer order
        timestamp created_at
        timestamp updated_at
    }
    
    ENROLLMENTS {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        enum status
        timestamp enrolled_at
        timestamp completed_at
        timestamp created_at
        timestamp updated_at
    }
    
    LESSON_PROGRESS {
        bigint id PK
        bigint user_id FK
        bigint lesson_id FK
        bigint course_id FK
        boolean is_completed
        integer progress_percentage
        timestamp started_at
        timestamp completed_at
        timestamp created_at
        timestamp updated_at
    }
    
    SUBSCRIPTIONS {
        bigint id PK
        bigint user_id FK
        enum plan
        decimal price
        date start_date
        date end_date
        enum status
        string payment_method
        string transaction_id
        timestamp created_at
        timestamp updated_at
    }
```

## Légende des Relations

| Symbole | Signification |
|---------|---------------|
| `||--o{` | Un à Plusieurs (1:N) |
| `}o--||` | Plusieurs à Un (N:1) |
| `}o--o{` | Plusieurs à Plusieurs (N:M) |
| `||--||` | Un à Un (1:1) |

## Types de Données

### Enums

**User.role:**
- `student` : Étudiant
- `teacher` : Professeur
- `admin` : Administrateur

**Course.level:**
- `Débutant` : Niveau débutant
- `Intermédiaire` : Niveau intermédiaire
- `Avancé` : Niveau avancé

**Enrollment.status:**
- `active` : Inscription active
- `completed` : Cours complété
- `cancelled` : Inscription annulée

**Subscription.plan:**
- `free` : Plan gratuit
- `standard` : Plan standard (12 500 FCFA/mois)
- `premium` : Plan premium (25 500 FCFA/mois)

**Subscription.status:**
- `active` : Abonnement actif
- `expired` : Abonnement expiré
- `cancelled` : Abonnement annulé

## Contraintes d'Intégrité

1. **Foreign Keys (Cascade)**
   - `courses.instructor_id` → `users.id` (ON DELETE CASCADE)
   - `courses.category_id` → `categories.id` (ON DELETE RESTRICT)
   - `lessons.course_id` → `courses.id` (ON DELETE CASCADE)
   - `verses.lesson_id` → `lessons.id` (ON DELETE CASCADE)
   - `enrollments.user_id` → `users.id` (ON DELETE CASCADE)
   - `enrollments.course_id` → `courses.id` (ON DELETE CASCADE)
   - `lesson_progress.user_id` → `users.id` (ON DELETE CASCADE)
   - `lesson_progress.lesson_id` → `lessons.id` (ON DELETE CASCADE)
   - `lesson_progress.course_id` → `courses.id` (ON DELETE CASCADE)
   - `subscriptions.user_id` → `users.id` (ON DELETE CASCADE)

2. **Unique Constraints**
   - `users.email` : Email unique
   - `courses.slug` : Slug unique pour les cours
   - `categories.slug` : Slug unique pour les catégories
   - `enrollments(user_id, course_id)` : Inscription unique par étudiant/cours
   - `lesson_progress(user_id, lesson_id)` : Progression unique par étudiant/leçon

3. **Index**
   - Index sur les colonnes fréquemment utilisées pour optimiser les requêtes
   - Index composites pour les requêtes complexes

---

**Documentation créée le :** 2025-12-10
**Version :** 1.0

