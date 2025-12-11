# Guide de Test avec Postman

## 🚀 Démarrage Rapide

### 1. Démarrer le serveur backend

Le serveur est déjà démarré en arrière-plan. Si vous devez le redémarrer :

```bash
cd backend
php artisan serve
```

Le serveur sera accessible sur : `http://localhost:8000`

### 2. Vérifier que le serveur fonctionne

Ouvrez votre navigateur ou Postman et testez :
```
GET http://localhost:8000/up
```

Vous devriez recevoir une réponse `200 OK`.

### 3. Importer les requêtes dans Postman

1. Ouvrez Postman
2. Créez une nouvelle Collection : "Ouma Islamic Academy API"
3. Utilisez les requêtes cURL du fichier `POSTMAN_REQUESTS.md`

## 📋 Étapes de Test Recommandées

### Étape 1: Tester l'Authentification

1. **Inscription** (POST `/api/v1/register`)
   - Créez un nouvel utilisateur
   - Notez le token dans la réponse

2. **Connexion** (POST `/api/v1/login`)
   - Utilisez : `admin@ouma.islamic` / `password`
   - Copiez le token pour les requêtes suivantes

3. **Récupérer le profil** (GET `/api/v1/me`)
   - Utilisez le token dans l'en-tête Authorization

### Étape 2: Tester les Catégories

1. **Liste des catégories** (GET `/api/v1/categories`)
   - Route publique, pas besoin de token

2. **Détails d'une catégorie** (GET `/api/v1/categories/1`)

### Étape 3: Tester les Cours

1. **Liste des cours** (GET `/api/v1/courses`)
   - Route publique

2. **Détails d'un cours** (GET `/api/v1/courses/1`)

3. **Créer un cours** (POST `/api/v1/courses`)
   - Nécessite un token de professeur ou admin

### Étape 4: Tester les Inscriptions

1. **S'inscrire à un cours** (POST `/api/v1/courses/1/enroll`)
   - Nécessite un token d'étudiant

2. **Liste des inscriptions** (GET `/api/v1/enrollments`)

## 🔑 Configuration des Variables Postman

Créez des variables d'environnement dans Postman :

1. Cliquez sur "Environments" → "Create Environment"
2. Ajoutez :
   - `base_url` = `http://localhost:8000/api/v1`
   - `token` = (vide pour l'instant, sera rempli après connexion)

3. Dans vos requêtes, utilisez :
   - URL : `{{base_url}}/login`
   - Header : `Authorization: Bearer {{token}}`

## 📝 Exemple de Workflow Complet

1. **Connexion Admin**
   ```
   POST {{base_url}}/login
   Body: {
     "email": "admin@ouma.islamic",
     "password": "password"
   }
   ```
   - Copiez le token de la réponse
   - Mettez à jour la variable `token` dans Postman

2. **Récupérer le profil**
   ```
   GET {{base_url}}/me
   Header: Authorization: Bearer {{token}}
   ```

3. **Liste des cours**
   ```
   GET {{base_url}}/courses
   ```

4. **Créer un cours**
   ```
   POST {{base_url}}/courses
   Header: Authorization: Bearer {{token}}
   Body: {
     "title": "Test Course",
     "description": "Description",
     "category_id": 1,
     "level": "Débutant"
   }
   ```

## ⚠️ Erreurs Courantes

### Erreur 401 Unauthorized
- Vérifiez que le token est bien dans l'en-tête Authorization
- Vérifiez que le token n'a pas expiré (reconnectez-vous)

### Erreur 404 Not Found
- Vérifiez que le serveur est bien démarré
- Vérifiez l'URL (doit commencer par `/api/v1`)

### Erreur 422 Validation Error
- Vérifiez les données envoyées
- Regardez le champ `errors` dans la réponse pour les détails

### Erreur CORS
- Vérifiez que CORS est configuré dans `config/cors.php`
- Vérifiez que l'origine est autorisée

## 📊 Vérification des Réponses

Toutes les réponses suivent ce format :

**Succès**:
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

**Erreur**:
```json
{
  "success": false,
  "message": "...",
  "errors": { ... }
}
```

## 🎯 Prochaines Étapes

Après avoir testé toutes les requêtes dans Postman :

1. ✅ Vérifiez que toutes les routes fonctionnent
2. ✅ Testez les différents rôles (student, teacher, admin)
3. ✅ Testez les cas d'erreur (validation, permissions)
4. ✅ Intégrez avec le frontend React

---

**Le serveur backend est démarré et prêt pour les tests ! 🚀**

