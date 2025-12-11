# 📊 Modélisation de la Base de Données - Plateforme d'Étude Coranique

## 🎯 Vue d'ensemble

Cette modélisation suit les principes de Clean Architecture et les bonnes pratiques Laravel pour créer une base de données robuste, scalable et maintenable.

## 📐 Diagramme UML - Modèle Entité-Relation

```
┌─────────────────────────────────────────────────────────────────┐
│                         MODÈLE DE DONNÉES                        │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐
│    USERS     │
├──────────────┤
│ id (PK)      │
│ first_name   │
│ last_name    │
│ email (UNIQ) │
│ password     │
│ role         │◄─── ENUM: student, teacher, admin
│ avatar       │
│ is_active    │
│ created_at   │
│ updated_at   │
│ deleted_at   │
└──────┬───────┘
       │
       │ 1:N
       │
       ├─────────────────────────────────────────────┐
       │                                             │
       │                                             │
┌──────▼──────────┐                    ┌────────────▼──────────┐
│   COURSES       │                    │    ENROLLMENTS        │
├─────────────────┤                    ├───────────────────────┤
│ id (PK)         │                    │ id (PK)               │
│ title           │                    │ user_id (FK)          │
│ slug (UNIQ)     │                    │ course_id (FK)        │
│ description     │                    │ status                │
│ instructor_id   │◄─── N:1 ───────────│ enrolled_at           │
│ category_id     │◄─── N:1             │ completed_at          │
│ level           │◄─── ENUM            │ created_at            │
│ thumbnail       │                     │ updated_at            │
│ duration        │                     └───────────────────────┘
│ lessons_count   │
│ price           │
│ rating          │
│ students_count  │
│ featured        │
│ is_published    │
│ created_at      │
│ updated_at      │
│ deleted_at      │
└──────┬──────────┘
       │
       │ 1:N
       │
┌──────▼──────────┐                    ┌───────────────────────┐
│    LESSONS      │                    │   LESSON_PROGRESS      │
├─────────────────┤                    ├───────────────────────┤
│ id (PK)         │                    │ id (PK)               │
│ course_id (FK)  │                    │ user_id (FK)           │
│ title           │                    │ lesson_id (FK)        │
│ slug            │                    │ course_id (FK)        │
│ description     │                    │ is_completed           │
│ content         │                    │ progress_percentage   │
│ video_url       │                    │ started_at             │
│ audio_url       │                    │ completed_at           │
│ duration        │                    │ created_at             │
│ order           │                    │ updated_at             │
│ is_locked       │                    └───────────────────────┘
│ created_at      │
│ updated_at      │
│ deleted_at      │
└──────┬──────────┘
       │
       │ 1:N
       │
┌──────▼──────────┐
│     VERSES      │
├─────────────────┤
│ id (PK)         │
│ lesson_id (FK)  │
│ arabic          │
│ translation     │
│ audio_url       │
│ verse_number    │
│ order           │
│ created_at      │
│ updated_at      │
└─────────────────┘

┌──────────────┐                    ┌───────────────────────┐
│  CATEGORIES  │                    │   SUBSCRIPTIONS       │
├──────────────┤                    ├───────────────────────┤
│ id (PK)      │                    │ id (PK)               │
│ name         │                    │ user_id (FK)          │
│ slug (UNIQ)  │                    │ plan                  │◄─── ENUM: free, standard, premium
│ description  │                    │ price                  │
│ icon         │                    │ start_date             │
│ order        │                    │ end_date               │
│ is_active    │                    │ status                 │◄─── ENUM: active, expired, cancelled
│ created_at   │                    │ payment_method         │
│ updated_at   │                    │ transaction_id         │
│ deleted_at   │                    │ created_at             │
└──────────────┘                    │ updated_at             │
                                     └───────────────────────┘
```

## 📋 Description des Entités

### 1. **USERS** (Utilisateurs)
Représente tous les utilisateurs de la plateforme (étudiants, professeurs, administrateurs).

**Attributs :**
- `id` : Identifiant unique (Primary Key)
- `first_name` : Prénom
- `last_name` : Nom
- `email` : Email unique
- `password` : Mot de passe hashé
- `role` : Rôle (student, teacher, admin)
- `avatar` : URL de l'avatar (nullable)
- `is_active` : Statut actif/inactif
- `email_verified_at` : Date de vérification email
- `remember_token` : Token de session
- `created_at`, `updated_at`, `deleted_at` : Timestamps

**Relations :**
- 1:N avec `COURSES` (instructor_id)
- 1:N avec `ENROLLMENTS`
- 1:N avec `LESSON_PROGRESS`
- 1:N avec `SUBSCRIPTIONS`

### 2. **CATEGORIES** (Catégories de cours)
Catégories pour organiser les cours (Tajweed, Mémorisation, Langue Arabe, etc.).

**Attributs :**
- `id` : Identifiant unique
- `name` : Nom de la catégorie
- `slug` : Slug unique pour l'URL
- `description` : Description (nullable)
- `icon` : Icône (nullable)
- `order` : Ordre d'affichage
- `is_active` : Statut actif/inactif
- `created_at`, `updated_at`, `deleted_at` : Timestamps

**Relations :**
- 1:N avec `COURSES`

### 3. **COURSES** (Cours)
Cours proposés sur la plateforme.

**Attributs :**
- `id` : Identifiant unique
- `title` : Titre du cours
- `slug` : Slug unique pour l'URL
- `description` : Description complète
- `instructor_id` : ID du professeur (Foreign Key)
- `category_id` : ID de la catégorie (Foreign Key)
- `level` : Niveau (Débutant, Intermédiaire, Avancé)
- `thumbnail` : URL de l'image de couverture
- `duration` : Durée totale (ex: "12h 30min")
- `lessons_count` : Nombre de leçons
- `price` : Prix en FCFA (nullable pour cours gratuits)
- `rating` : Note moyenne (0.00 à 5.00)
- `students_count` : Nombre d'étudiants inscrits
- `featured` : Cours mis en avant
- `is_published` : Statut de publication
- `created_at`, `updated_at`, `deleted_at` : Timestamps

**Relations :**
- N:1 avec `USERS` (instructor)
- N:1 avec `CATEGORIES`
- 1:N avec `LESSONS`
- 1:N avec `ENROLLMENTS`

### 4. **LESSONS** (Leçons)
Leçons contenues dans un cours.

**Attributs :**
- `id` : Identifiant unique
- `course_id` : ID du cours (Foreign Key)
- `title` : Titre de la leçon
- `slug` : Slug (nullable)
- `description` : Description
- `content` : Contenu textuel/transcript (nullable)
- `video_url` : URL de la vidéo (nullable)
- `audio_url` : URL de l'audio (nullable)
- `duration` : Durée (ex: "15:00")
- `order` : Ordre dans le cours
- `is_locked` : Leçon verrouillée (débloquée progressivement)
- `created_at`, `updated_at`, `deleted_at` : Timestamps

**Relations :**
- N:1 avec `COURSES`
- 1:N avec `VERSES`
- 1:N avec `LESSON_PROGRESS`

### 5. **VERSES** (Versets)
Versets coraniques associés à une leçon.

**Attributs :**
- `id` : Identifiant unique
- `lesson_id` : ID de la leçon (Foreign Key)
- `arabic` : Texte en arabe
- `translation` : Traduction (nullable)
- `audio_url` : URL de l'audio de récitation (nullable)
- `verse_number` : Numéro du verset (nullable)
- `order` : Ordre d'affichage
- `created_at`, `updated_at` : Timestamps

**Relations :**
- N:1 avec `LESSONS`

### 6. **ENROLLMENTS** (Inscriptions)
Inscriptions des étudiants aux cours.

**Attributs :**
- `id` : Identifiant unique
- `user_id` : ID de l'étudiant (Foreign Key)
- `course_id` : ID du cours (Foreign Key)
- `status` : Statut (active, completed, cancelled)
- `enrolled_at` : Date d'inscription
- `completed_at` : Date de complétion (nullable)
- `created_at`, `updated_at` : Timestamps

**Relations :**
- N:1 avec `USERS`
- N:1 avec `COURSES`

**Contraintes :**
- Unique sur (user_id, course_id) : Un étudiant ne peut s'inscrire qu'une fois à un cours

### 7. **LESSON_PROGRESS** (Progression des leçons)
Suivi de la progression des étudiants sur les leçons.

**Attributs :**
- `id` : Identifiant unique
- `user_id` : ID de l'étudiant (Foreign Key)
- `lesson_id` : ID de la leçon (Foreign Key)
- `course_id` : ID du cours (Foreign Key) - pour optimiser les requêtes
- `is_completed` : Leçon terminée ou non
- `progress_percentage` : Pourcentage de progression (0-100)
- `started_at` : Date de début (nullable)
- `completed_at` : Date de complétion (nullable)
- `created_at`, `updated_at` : Timestamps

**Relations :**
- N:1 avec `USERS`
- N:1 avec `LESSONS`
- N:1 avec `COURSES`

**Contraintes :**
- Unique sur (user_id, lesson_id) : Une progression unique par étudiant/leçon

### 8. **SUBSCRIPTIONS** (Abonnements)
Abonnements des utilisateurs (Free, Standard, Premium).

**Attributs :**
- `id` : Identifiant unique
- `user_id` : ID de l'utilisateur (Foreign Key)
- `plan` : Plan d'abonnement (free, standard, premium)
- `price` : Prix payé en FCFA (nullable)
- `start_date` : Date de début
- `end_date` : Date de fin (nullable pour free)
- `status` : Statut (active, expired, cancelled)
- `payment_method` : Méthode de paiement (nullable)
- `transaction_id` : ID de transaction (nullable)
- `created_at`, `updated_at` : Timestamps

**Relations :**
- N:1 avec `USERS`

## 🔗 Relations Principales

1. **User → Courses** (1:N)
   - Un professeur peut créer plusieurs cours
   - Relation via `instructor_id`

2. **Course → Lessons** (1:N)
   - Un cours contient plusieurs leçons
   - Relation via `course_id`

3. **Lesson → Verses** (1:N)
   - Une leçon peut contenir plusieurs versets
   - Relation via `lesson_id`

4. **User → Enrollments → Course** (N:M)
   - Un étudiant peut s'inscrire à plusieurs cours
   - Un cours peut avoir plusieurs étudiants
   - Table pivot : `enrollments`

5. **User → Lesson_Progress → Lesson** (N:M)
   - Un étudiant a une progression sur plusieurs leçons
   - Une leçon peut avoir plusieurs progressions d'étudiants
   - Table pivot : `lesson_progress`

6. **Category → Courses** (1:N)
   - Une catégorie contient plusieurs cours
   - Relation via `category_id`

7. **User → Subscriptions** (1:N)
   - Un utilisateur peut avoir plusieurs abonnements (historique)
   - Relation via `user_id`

## 📊 Index et Optimisations

### Index créés pour optimiser les requêtes :

1. **COURSES**
   - `is_published, featured` : Pour les listes de cours
   - `category_id` : Filtrage par catégorie
   - `instructor_id` : Cours d'un professeur

2. **LESSONS**
   - `course_id, order` : Tri des leçons par cours

3. **ENROLLMENTS**
   - `user_id` : Inscriptions d'un étudiant
   - `course_id` : Étudiants d'un cours
   - Unique `(user_id, course_id)` : Éviter les doublons

4. **LESSON_PROGRESS**
   - `user_id, course_id` : Progression d'un étudiant sur un cours
   - `lesson_id` : Progression sur une leçon
   - Unique `(user_id, lesson_id)` : Progression unique

5. **SUBSCRIPTIONS**
   - `user_id, status` : Abonnements actifs d'un utilisateur
   - `end_date` : Recherche d'abonnements expirés

## 🔒 Contraintes et Règles Métier

1. **Soft Deletes** : Utilisés pour `users`, `courses`, `lessons`, `categories`
   - Permet de conserver l'historique tout en masquant les données supprimées

2. **Cascade Deletes** :
   - Suppression d'un cours → Suppression des leçons
   - Suppression d'une leçon → Suppression des versets
   - Suppression d'un utilisateur → Suppression des inscriptions et progressions

3. **Restrict Deletes** :
   - Impossible de supprimer une catégorie si elle contient des cours

4. **Unique Constraints** :
   - Email unique dans `users`
   - Slug unique dans `courses` et `categories`
   - Inscription unique : `(user_id, course_id)` dans `enrollments`
   - Progression unique : `(user_id, lesson_id)` dans `lesson_progress`

## 🎯 Bonnes Pratiques Appliquées

1. ✅ **Normalisation** : Structure normalisée (3NF)
2. ✅ **Index** : Index sur les colonnes fréquemment utilisées
3. ✅ **Foreign Keys** : Contraintes d'intégrité référentielle
4. ✅ **Soft Deletes** : Conservation de l'historique
5. ✅ **Timestamps** : Traçabilité des données
6. ✅ **Slugs** : URLs SEO-friendly
7. ✅ **Enum Types** : Types de données stricts
8. ✅ **Nullable Fields** : Champs optionnels correctement définis

## 📈 Évolutivité

La structure est conçue pour être facilement extensible :

- Ajout de nouvelles catégories sans impact
- Ajout de nouveaux plans d'abonnement
- Extension des types de contenu (quiz, exercices, etc.)
- Support multi-langues (ajout de colonnes de traduction)
- Système de notifications (table séparée)
- Système de commentaires/forum (tables séparées)

---

**Modélisation créée le :** 2025-12-10
**Version :** 1.0
**Auteur :** Équipe de développement

