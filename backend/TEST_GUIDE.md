# Guide de Test - Backend Ouma Islamic Academy

## 🧪 Tests API

### Script de Test Automatique

Un script de test PHP est disponible pour tester tous les endpoints de l'API.

#### Prérequis

1. MySQL doit être démarré
2. Les migrations doivent être exécutées
3. Les seeders doivent être exécutés

#### Exécution

```bash
# Windows (PowerShell)
cd backend
php tests/api-test.php

# Ou avec le script PowerShell
powershell -ExecutionPolicy Bypass -File test-api.ps1
```

#### Ce qui est testé

- ✅ Inscription (Register)
- ✅ Connexion (Login)
- ✅ Récupération utilisateur (Get Me)
- ✅ Liste des catégories
- ✅ Liste des cours
- ✅ Détails d'un cours
- ✅ Liste des utilisateurs
- ✅ Inscription à un cours
- ✅ Liste des inscriptions
- ✅ Liste des leçons
- ✅ Déconnexion

### Test Manuel avec Postman

1. **Inscription**
   ```
   POST http://localhost:8000/api/v1/register
   Content-Type: application/json
   
   {
     "first_name": "Test",
     "last_name": "User",
     "email": "test@example.com",
     "password": "password123",
     "password_confirmation": "password123"
   }
   ```

2. **Connexion**
   ```
   POST http://localhost:8000/api/v1/login
   Content-Type: application/json
   
   {
     "email": "admin@ouma.islamic",
     "password": "password"
   }
   ```

3. **Récupérer les cours**
   ```
   GET http://localhost:8000/api/v1/courses
   Authorization: Bearer {token}
   ```

## 🎭 Tests E2E

### Installation

```bash
cd e2e
npm install
```

### Exécution

```bash
# Tous les tests
npm test

# Avec interface UI
npm run test:ui

# En mode visible (headed)
npm run test:headed

# En mode debug
npm run test:debug

# Voir le rapport
npm run report
```

### Tests Disponibles

- **auth.spec.ts**: Tests d'authentification
  - Affichage de la page de connexion
  - Connexion avec identifiants valides
  - Erreur avec identifiants invalides
  - Inscription d'un nouvel utilisateur
  - Déconnexion

- **courses.spec.ts**: Tests des cours
  - Affichage de la liste des cours
  - Navigation vers les détails d'un cours

### Prérequis pour E2E

1. Le frontend doit être démarré (`npm run dev`)
2. Le backend doit être démarré (`php artisan serve`)
3. Les migrations et seeders doivent être exécutés

## 🔧 Dépannage

### Erreur: "Route not found"
- Vérifiez que le serveur Laravel est démarré
- Vérifiez que les routes sont bien enregistrées: `php artisan route:list`

### Erreur: "Database connection failed"
- Vérifiez que MySQL est démarré
- Vérifiez la configuration dans `.env`
- Exécutez les migrations: `php artisan migrate`

### Erreur: "CORS error"
- Vérifiez que CORS est configuré dans `config/cors.php`
- Vérifiez que l'origine du frontend est autorisée

### Erreur E2E: "Page not found"
- Vérifiez que le frontend est démarré sur le port 5173
- Vérifiez que le backend est démarré sur le port 8000

## 📊 Résultats Attendus

### Tests API
- Tous les tests doivent passer (✅)
- Aucune erreur ne doit être affichée

### Tests E2E
- Tous les scénarios doivent passer
- Les pages doivent se charger correctement
- Les interactions doivent fonctionner

---

**Note**: Assurez-vous que tous les services sont démarrés avant d'exécuter les tests.

