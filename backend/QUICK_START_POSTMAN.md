# 🚀 Démarrage Rapide - Test avec Postman

## ✅ Serveur Backend

Le serveur backend est **déjà démarré** et accessible sur :
```
http://localhost:8000
```

## 📋 Fichiers de Référence

1. **`POSTMAN_REQUESTS.md`** - Toutes les requêtes cURL prêtes à copier
2. **`TEST_WITH_POSTMAN.md`** - Guide détaillé de test

## 🎯 Test Rapide

### 1. Test de santé du serveur
```
GET http://localhost:8000/up
```

### 2. Connexion (Premier test)
```
POST http://localhost:8000/api/v1/login
Content-Type: application/json

{
  "email": "admin@ouma.islamic",
  "password": "password"
}
```

**Copiez le token de la réponse !**

### 3. Récupérer votre profil
```
GET http://localhost:8000/api/v1/me
Authorization: Bearer {votre_token}
```

## 📝 Import dans Postman

### Méthode 1: Copier-coller cURL
1. Ouvrez Postman
2. Cliquez sur "Import"
3. Sélectionnez "Raw text"
4. Copiez une requête cURL depuis `POSTMAN_REQUESTS.md`
5. Postman la convertira automatiquement

### Méthode 2: Créer manuellement
1. Créez une nouvelle Collection: "Ouma Islamic Academy"
2. Créez un Environment avec:
   - `base_url` = `http://localhost:8000/api/v1`
   - `token` = (vide, sera rempli après connexion)
3. Créez les requêtes en utilisant `POSTMAN_REQUESTS.md` comme référence

## 🔑 Comptes de Test

- **Admin**: `admin@ouma.islamic` / `password`
- **Professeur**: `ahmed@ouma.islamic` / `password`
- **Étudiant**: Créé via les seeders

## ⚡ Requêtes Essentielles

### Authentification
- ✅ POST `/api/v1/register` - Inscription
- ✅ POST `/api/v1/login` - Connexion
- ✅ GET `/api/v1/me` - Profil utilisateur
- ✅ POST `/api/v1/logout` - Déconnexion

### Cours
- ✅ GET `/api/v1/courses` - Liste des cours
- ✅ GET `/api/v1/courses/{id}` - Détails d'un cours
- ✅ POST `/api/v1/courses` - Créer un cours (Teacher/Admin)

### Inscriptions
- ✅ POST `/api/v1/courses/{id}/enroll` - S'inscrire à un cours
- ✅ GET `/api/v1/enrollments` - Liste des inscriptions

## 🎯 Prochaines Étapes

1. Testez la connexion dans Postman
2. Explorez toutes les routes dans `POSTMAN_REQUESTS.md`
3. Testez avec différents rôles (student, teacher, admin)
4. Vérifiez les permissions et validations

---

**Le serveur est prêt ! Ouvrez Postman et commencez à tester ! 🚀**

