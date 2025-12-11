# Documentation API - Ouma Islamic Academy

## Base URL

```
http://localhost:8000/api/v1
```

## Authentification

L'API utilise Laravel Sanctum pour l'authentification par token. Tous les endpoints protégés nécessitent un token Bearer dans l'en-tête `Authorization`.

```
Authorization: Bearer {token}
```

## Endpoints

### Authentification

#### POST /register
Inscription d'un nouvel utilisateur.

**Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "role": "student" // optional: student, teacher, admin
}
```

**Response:**
```json
{
  "success": true,
  "message": "Inscription réussie.",
  "data": {
    "user": {
      "id": 1,
      "first_name": "John",
      "last_name": "Doe",
      "full_name": "John Doe",
      "email": "john@example.com",
      "role": "student",
      "avatar": null,
      "is_active": true
    },
    "token": "1|...",
    "token_type": "Bearer"
  }
}
```

#### POST /login
Connexion d'un utilisateur.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Connexion réussie.",
  "data": {
    "user": { ... },
    "token": "1|...",
    "token_type": "Bearer"
  }
}
```

#### POST /logout
Déconnexion (nécessite authentification).

**Response:**
```json
{
  "success": true,
  "message": "Déconnexion réussie."
}
```

#### GET /me
Récupérer l'utilisateur authentifié.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    ...
  }
}
```

### Catégories

#### GET /categories
Liste toutes les catégories.

**Query Parameters:**
- `active` (boolean): Filtrer par statut actif

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Tajweed",
      "slug": "tajweed",
      "description": "...",
      "icon": "...",
      "order": 1,
      "is_active": true,
      "courses_count": 5
    }
  ]
}
```

#### GET /categories/{id}
Récupère une catégorie spécifique.

### Cours

#### GET /courses
Liste tous les cours publiés.

**Query Parameters:**
- `category_id` (integer): Filtrer par catégorie
- `level` (string): Filtrer par niveau (Débutant, Intermédiaire, Avancé)
- `featured` (boolean): Filtrer les cours mis en avant
- `search` (string): Recherche dans le titre et la description
- `per_page` (integer): Nombre d'éléments par page (défaut: 15)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Introduction au Tajweed",
      "slug": "introduction-au-tajweed",
      "description": "...",
      "instructor": { ... },
      "category": { ... },
      "level": "Débutant",
      "thumbnail": "...",
      "duration": "10h",
      "lessons_count": 12,
      "price": 12500.00,
      "rating": 4.5,
      "students_count": 150,
      "featured": true,
      "is_published": true
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 5,
    "per_page": 15,
    "total": 75
  }
}
```

#### GET /courses/{id}
Récupère un cours spécifique avec ses leçons.

#### POST /courses
Crée un nouveau cours (nécessite authentification - Teacher/Admin).

**Body:**
```json
{
  "title": "Nouveau Cours",
  "description": "Description du cours",
  "category_id": 1,
  "level": "Débutant",
  "price": 12500.00,
  "featured": false
}
```

#### PUT /courses/{id}
Met à jour un cours (nécessite authentification - Owner/Admin).

#### DELETE /courses/{id}
Supprime un cours (nécessite authentification - Owner/Admin).

### Leçons

#### GET /lessons
Liste toutes les leçons.

**Query Parameters:**
- `course_id` (integer): Filtrer par cours

#### GET /lessons/{id}
Récupère une leçon spécifique avec ses versets.

#### POST /lessons
Crée une nouvelle leçon (nécessite authentification - Teacher/Admin).

**Body:**
```json
{
  "course_id": 1,
  "title": "Leçon 1",
  "description": "Description de la leçon",
  "content": "...",
  "video_url": "https://...",
  "audio_url": "https://...",
  "duration": "30min",
  "order": 1,
  "is_locked": false
}
```

#### PUT /lessons/{id}
Met à jour une leçon (nécessite authentification - Teacher/Admin).

#### DELETE /lessons/{id}
Supprime une leçon (nécessite authentification - Teacher/Admin).

### Inscriptions

#### GET /enrollments
Liste les inscriptions (étudiants voient uniquement les leurs).

**Query Parameters:**
- `course_id` (integer): Filtrer par cours
- `status` (string): Filtrer par statut (active, completed, cancelled)
- `user_id` (integer): Filtrer par utilisateur (Admin seulement)

#### POST /courses/{courseId}/enroll
S'inscrire à un cours (nécessite authentification - Student).

**Response:**
```json
{
  "success": true,
  "message": "Inscription au cours réussie.",
  "data": {
    "id": 1,
    "user": { ... },
    "course": { ... },
    "status": "active",
    "enrolled_at": "2025-12-10T20:00:00Z"
  }
}
```

#### GET /enrollments/{id}
Récupère une inscription spécifique.

#### PUT /enrollments/{id}
Met à jour le statut d'une inscription.

**Body:**
```json
{
  "status": "completed" // active, completed, cancelled
}
```

#### DELETE /enrollments/{id}
Annule une inscription.

### Utilisateurs

#### GET /users
Liste tous les utilisateurs (nécessite authentification - Admin).

**Query Parameters:**
- `role` (string): Filtrer par rôle
- `is_active` (boolean): Filtrer par statut actif
- `search` (string): Recherche dans le nom et l'email
- `per_page` (integer): Nombre d'éléments par page

#### GET /users/{id}
Récupère un utilisateur spécifique.

#### PUT /users/{id}
Met à jour un utilisateur.

**Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "avatar": "...",
  "password": "newpassword" // optional
}
```

## Codes de statut HTTP

- `200` - Succès
- `201` - Créé avec succès
- `403` - Accès non autorisé
- `404` - Ressource non trouvée
- `422` - Erreur de validation
- `500` - Erreur serveur

## Format des erreurs

```json
{
  "success": false,
  "message": "Message d'erreur",
  "errors": {
    "field": ["Message d'erreur pour ce champ"]
  }
}
```

## Rôles et permissions

- **Student**: Peut s'inscrire aux cours, voir ses propres inscriptions
- **Teacher**: Peut créer et gérer ses propres cours et leçons
- **Admin**: Accès complet à toutes les fonctionnalités

## Notes

- Tous les timestamps sont au format ISO 8601
- Les prix sont en FCFA
- Les niveaux de cours sont: Débutant, Intermédiaire, Avancé
- Les statuts d'inscription sont: active, completed, cancelled

