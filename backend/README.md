# Backend - Ouma Islamic Academy

Backend Laravel pour la plateforme d'apprentissage du Coran.

## 🚀 Installation

### Prérequis

- PHP >= 8.2
- Composer
- MySQL >= 8.0
- Node.js & NPM (pour les assets)

### Étapes d'installation

1. **Installer les dépendances**
```bash
composer install
```

2. **Configurer l'environnement**
```bash
cp .env.example .env
php artisan key:generate
```

3. **Configurer la base de données**

Éditer `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ouma
DB_USERNAME=root
DB_PASSWORD=
```

4. **Créer la base de données**
```bash
php create_database.php
```

5. **Exécuter les migrations**
```bash
php artisan migrate
```

6. **Démarrer le serveur**
```bash
php artisan serve
```

L'API sera accessible sur `http://localhost:8000/api/v1`

## 📁 Structure du projet

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/    # Contrôleurs API
│   │   ├── Requests/           # Validation des requêtes
│   │   └── Resources/          # Transformation des réponses
│   ├── Models/                 # Modèles Eloquent
│   └── Services/               # Services métier
├── database/
│   └── migrations/             # Migrations
├── routes/
│   └── api.php                 # Routes API
└── config/                      # Configuration
```

## 🔐 Authentification

L'API utilise **Laravel Sanctum** pour l'authentification par token.

### Inscription
```bash
POST /api/v1/register
```

### Connexion
```bash
POST /api/v1/login
```

### Utilisation du token
Ajouter dans les en-têtes:
```
Authorization: Bearer {token}
```

## 📚 Documentation

- **[API Documentation](API_DOCUMENTATION.md)** - Documentation complète de l'API
- **[Backend Architecture](BACKEND_ARCHITECTURE.md)** - Architecture et principes
- **[Database Modeling](DATABASE_MODELING.md)** - Modélisation de la base de données
- **[UML Diagrams](UML_DIAGRAM.md)** - Diagrammes UML

## 🎯 Fonctionnalités

### ✅ Implémenté

- ✅ Authentification (Register, Login, Logout)
- ✅ Gestion des utilisateurs (CRUD)
- ✅ Gestion des catégories
- ✅ Gestion des cours (CRUD)
- ✅ Gestion des leçons (CRUD)
- ✅ Inscriptions aux cours
- ✅ Validation des données (Form Requests)
- ✅ Transformation des réponses (API Resources)
- ✅ Service de progression des leçons
- ✅ Routes API RESTful
- ✅ Documentation complète

### 🔄 À venir

- [ ] Gestion des versets coraniques
- [ ] Système de progression détaillé
- [ ] Gestion des abonnements
- [ ] Notifications
- [ ] Tests unitaires et d'intégration
- [ ] Cache et optimisation
- [ ] Upload de fichiers (images, vidéos)

## 🛠️ Technologies

- **Laravel 11** - Framework PHP
- **Laravel Sanctum** - Authentification API
- **MySQL** - Base de données
- **Eloquent ORM** - ORM Laravel

## 📝 Rôles

- **Student** - Étudiant (peut s'inscrire aux cours)
- **Teacher** - Professeur (peut créer et gérer des cours)
- **Admin** - Administrateur (accès complet)

## 🔒 Sécurité

- Validation stricte des entrées
- Authentification par token
- Autorisation basée sur les rôles
- Hachage des mots de passe (Bcrypt)
- Protection CSRF (désactivée pour API)

## 📊 Base de données

Base de données: `ouma`

**Tables principales**:
- `users` - Utilisateurs
- `categories` - Catégories
- `courses` - Cours
- `lessons` - Leçons
- `verses` - Versets
- `enrollments` - Inscriptions
- `lesson_progress` - Progression
- `subscriptions` - Abonnements

## 🚦 Codes de statut HTTP

- `200` - Succès
- `201` - Créé
- `403` - Non autorisé
- `404` - Non trouvé
- `422` - Erreur de validation
- `500` - Erreur serveur

## 📞 Support

Pour toute question ou problème, consultez la documentation ou créez une issue.

## 📄 Licence

Propriétaire - Ouma Islamic Academy
