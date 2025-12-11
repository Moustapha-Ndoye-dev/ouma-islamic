# Requêtes API - Postman Collection

Ce fichier contient toutes les requêtes cURL pour tester l'API Ouma Islamic Academy dans Postman.

## 🔧 Configuration

**Base URL**: `http://localhost:8000/api/v1`

**Headers par défaut**:
```
Content-Type: application/json
Accept: application/json
```

Pour les routes protégées, ajoutez :
```
Authorization: Bearer {token}
```

---

## 🔐 Authentification

### 1. Inscription (Register)

```bash
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "test@example.com",
    "password": "password123",
    "password_confirmation": "password123",
    "role": "student"
  }'
```

**Réponse attendue** (201):
```json
{
  "success": true,
  "message": "Inscription réussie.",
  "data": {
    "user": {
      "id": 1,
      "first_name": "Test",
      "last_name": "User",
      "email": "test@example.com",
      "role": "student"
    },
    "token": "1|...",
    "token_type": "Bearer"
  }
}
```

### 2. Connexion (Login)

```bash
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "email": "admin@ouma.islamic",
    "password": "password"
  }'
```

**Réponse attendue** (200):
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

**💡 Copiez le token pour les requêtes suivantes !**

### 3. Récupérer l'utilisateur authentifié (Me)

```bash
curl -X GET http://localhost:8000/api/v1/me \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 4. Déconnexion (Logout)

```bash
curl -X POST http://localhost:8000/api/v1/logout \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

---

## 📚 Catégories

### 1. Liste des catégories

```bash
curl -X GET http://localhost:8000/api/v1/categories \
  -H "Accept: application/json"
```

### 2. Détails d'une catégorie

```bash
curl -X GET http://localhost:8000/api/v1/categories/1 \
  -H "Accept: application/json"
```

### 3. Filtrer les catégories actives

```bash
curl -X GET "http://localhost:8000/api/v1/categories?active=true" \
  -H "Accept: application/json"
```

---

## 📖 Cours

### 1. Liste des cours

```bash
curl -X GET http://localhost:8000/api/v1/courses \
  -H "Accept: application/json"
```

### 2. Détails d'un cours

```bash
curl -X GET http://localhost:8000/api/v1/courses/1 \
  -H "Accept: application/json"
```

### 3. Filtrer par catégorie

```bash
curl -X GET "http://localhost:8000/api/v1/courses?category_id=1" \
  -H "Accept: application/json"
```

### 4. Filtrer par niveau

```bash
curl -X GET "http://localhost:8000/api/v1/courses?level=Débutant" \
  -H "Accept: application/json"
```

### 5. Rechercher des cours

```bash
curl -X GET "http://localhost:8000/api/v1/courses?search=tajweed" \
  -H "Accept: application/json"
```

### 6. Cours mis en avant

```bash
curl -X GET "http://localhost:8000/api/v1/courses?featured=true" \
  -H "Accept: application/json"
```

### 7. Créer un cours (Teacher/Admin)

```bash
curl -X POST http://localhost:8000/api/v1/courses \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "title": "Nouveau Cours de Tajweed",
    "description": "Description du cours",
    "category_id": 1,
    "level": "Débutant",
    "price": 12500.00,
    "featured": false
  }'
```

### 8. Mettre à jour un cours (Owner/Admin)

```bash
curl -X PUT http://localhost:8000/api/v1/courses/1 \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "title": "Titre mis à jour",
    "price": 15000.00,
    "featured": true
  }'
```

### 9. Supprimer un cours (Owner/Admin)

```bash
curl -X DELETE http://localhost:8000/api/v1/courses/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

---

## 📝 Leçons

### 1. Liste des leçons

```bash
curl -X GET "http://localhost:8000/api/v1/lessons?course_id=1" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 2. Détails d'une leçon

```bash
curl -X GET http://localhost:8000/api/v1/lessons/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 3. Créer une leçon (Teacher/Admin)

```bash
curl -X POST http://localhost:8000/api/v1/lessons \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "course_id": 1,
    "title": "Leçon 1: Introduction",
    "description": "Description de la leçon",
    "content": "Contenu de la leçon",
    "video_url": "https://example.com/video.mp4",
    "audio_url": "https://example.com/audio.mp3",
    "duration": "30min",
    "order": 1,
    "is_locked": false
  }'
```

### 4. Mettre à jour une leçon (Teacher/Admin)

```bash
curl -X PUT http://localhost:8000/api/v1/lessons/1 \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "title": "Titre mis à jour",
    "is_locked": true
  }'
```

### 5. Supprimer une leçon (Teacher/Admin)

```bash
curl -X DELETE http://localhost:8000/api/v1/lessons/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

---

## 📋 Inscriptions

### 1. Liste des inscriptions

```bash
curl -X GET http://localhost:8000/api/v1/enrollments \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 2. S'inscrire à un cours (Student)

```bash
curl -X POST http://localhost:8000/api/v1/courses/1/enroll \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 3. Détails d'une inscription

```bash
curl -X GET http://localhost:8000/api/v1/enrollments/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 4. Mettre à jour le statut d'une inscription

```bash
curl -X PUT http://localhost:8000/api/v1/enrollments/1 \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "status": "completed"
  }'
```

### 5. Annuler une inscription

```bash
curl -X DELETE http://localhost:8000/api/v1/enrollments/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

---

## 👥 Utilisateurs

### 1. Liste des utilisateurs (Admin)

```bash
curl -X GET http://localhost:8000/api/v1/users \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 2. Détails d'un utilisateur

```bash
curl -X GET http://localhost:8000/api/v1/users/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 3. Mettre à jour un utilisateur

```bash
curl -X PUT http://localhost:8000/api/v1/users/1 \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "first_name": "Nouveau",
    "last_name": "Nom",
    "email": "nouveau@example.com"
  }'
```

### 4. Filtrer par rôle

```bash
curl -X GET "http://localhost:8000/api/v1/users?role=student" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

### 5. Rechercher des utilisateurs

```bash
curl -X GET "http://localhost:8000/api/v1/users?search=test" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer {token}"
```

---

## 🧪 Scénarios de Test Recommandés

### Scénario 1: Inscription et Connexion
1. Inscription d'un nouvel utilisateur
2. Connexion avec les identifiants
3. Récupération du profil utilisateur
4. Déconnexion

### Scénario 2: Parcours Étudiant
1. Connexion en tant qu'étudiant
2. Liste des cours disponibles
3. Détails d'un cours
4. Inscription à un cours
5. Liste des inscriptions
6. Liste des leçons du cours

### Scénario 3: Parcours Professeur
1. Connexion en tant que professeur
2. Création d'un nouveau cours
3. Ajout de leçons au cours
4. Mise à jour du cours
5. Liste des cours créés

### Scénario 4: Parcours Admin
1. Connexion en tant qu'admin
2. Liste de tous les utilisateurs
3. Liste de tous les cours
4. Gestion des utilisateurs

---

## 📝 Notes Importantes

1. **Token d'authentification**: Après la connexion, copiez le token de la réponse et utilisez-le dans l'en-tête `Authorization: Bearer {token}` pour toutes les requêtes protégées.

2. **Variables Postman**: Vous pouvez créer des variables dans Postman :
   - `base_url`: `http://localhost:8000/api/v1`
   - `token`: Le token d'authentification (à mettre à jour après chaque connexion)

3. **Codes de statut HTTP**:
   - `200` - Succès
   - `201` - Créé
   - `403` - Non autorisé
   - `404` - Non trouvé
   - `422` - Erreur de validation
   - `500` - Erreur serveur

4. **Comptes de test**:
   - Admin: `admin@ouma.islamic` / `password`
   - Professeur: `ahmed@ouma.islamic` / `password`
   - Étudiant: Créé via les seeders

---

## 🔧 Import dans Postman

1. Ouvrez Postman
2. Cliquez sur "Import"
3. Sélectionnez "Raw text"
4. Collez une requête cURL
5. Postman convertira automatiquement en requête Postman

Ou créez une collection manuellement en utilisant ces requêtes comme référence.

---

**Bon test ! 🚀**

