# Architecture Backend - Ouma Islamic Academy

## Vue d'ensemble

Le backend est construit avec **Laravel 11** en suivant les principes de **Clean Architecture** et les **bonnes pratiques modernes** de développement.

## Structure du projet

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/          # Contrôleurs API RESTful
│   │   ├── Requests/         # Form Requests (validation)
│   │   └── Resources/        # API Resources (transformation)
│   ├── Models/               # Modèles Eloquent
│   ├── Services/             # Services métier
│   └── Providers/            # Service Providers
├── database/
│   └── migrations/           # Migrations de base de données
├── routes/
│   └── api.php               # Routes API
└── config/                    # Configuration
```

## Architecture en couches

### 1. Contrôleurs (Controllers)

**Responsabilité**: Gérer les requêtes HTTP et retourner les réponses.

**Localisation**: `app/Http/Controllers/Api/`

**Principes**:
- Contrôleurs minces (thin controllers)
- Délégation de la logique métier aux services
- Utilisation de Form Requests pour la validation
- Retour de Resources pour la transformation des données

**Exemple**:
```php
class CourseController extends Controller
{
    public function store(StoreCourseRequest $request)
    {
        // Validation automatique via Form Request
        // Logique métier simple
        // Retour via Resource
    }
}
```

### 2. Form Requests (Validation)

**Responsabilité**: Valider les données d'entrée.

**Localisation**: `app/Http/Requests/`

**Avantages**:
- Validation centralisée
- Messages d'erreur personnalisés
- Autorisation intégrée

**Exemple**:
```php
class StoreCourseRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
        ];
    }
}
```

### 3. API Resources (Transformation)

**Responsabilité**: Transformer les modèles en réponses JSON structurées.

**Localisation**: `app/Http/Resources/`

**Avantages**:
- Format de réponse cohérent
- Chargement conditionnel des relations
- Transformation flexible

**Exemple**:
```php
class CourseResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'instructor' => new UserResource($this->whenLoaded('instructor')),
        ];
    }
}
```

### 4. Modèles (Models)

**Responsabilité**: Représenter les entités de la base de données.

**Localisation**: `app/Models/`

**Fonctionnalités**:
- Relations Eloquent
- Scopes de requête
- Accessors/Mutators
- Soft Deletes (si nécessaire)

**Exemple**:
```php
class Course extends Model
{
    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }
}
```

### 5. Services (Services)

**Responsabilité**: Logique métier complexe.

**Localisation**: `app/Services/`

**Utilisation**:
- Logique métier réutilisable
- Opérations complexes
- Orchestration de plusieurs modèles

**Exemple**:
```php
class LessonProgressService
{
    public function updateProgress(User $user, Lesson $lesson, int $percentage)
    {
        // Logique complexe de mise à jour de progression
    }
}
```

## Authentification

### Laravel Sanctum

L'API utilise **Laravel Sanctum** pour l'authentification par token.

**Configuration**:
- Tokens stockés dans la table `personal_access_tokens`
- Middleware `auth:sanctum` pour protéger les routes
- Tokens avec expiration optionnelle

**Utilisation**:
```php
Route::middleware('auth:sanctum')->group(function () {
    // Routes protégées
});
```

## Base de données

### MySQL

- Base de données: `ouma`
- Charset: `utf8mb4`
- Collation: `utf8mb4_unicode_ci`

### Migrations

Toutes les tables sont définies via des migrations Laravel.

**Tables principales**:
- `users` - Utilisateurs
- `categories` - Catégories de cours
- `courses` - Cours
- `lessons` - Leçons
- `verses` - Versets coraniques
- `enrollments` - Inscriptions
- `lesson_progress` - Progression des leçons
- `subscriptions` - Abonnements

## Routes API

### Structure

Toutes les routes API sont préfixées par `/api/v1`.

**Groupes**:
- Routes publiques (sans authentification)
- Routes protégées (avec authentification)

### Exemple

```php
// Public
Route::get('/courses', [CourseController::class, 'index']);

// Protected
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/courses', [CourseController::class, 'store']);
});
```

## Gestion des erreurs

### Format standardisé

```json
{
  "success": false,
  "message": "Message d'erreur",
  "errors": {
    "field": ["Message de validation"]
  }
}
```

### Codes HTTP

- `200` - Succès
- `201` - Créé
- `403` - Non autorisé
- `404` - Non trouvé
- `422` - Erreur de validation
- `500` - Erreur serveur

## Sécurité

### Mesures implémentées

1. **Validation des entrées**: Form Requests
2. **Authentification**: Laravel Sanctum
3. **Autorisation**: Vérifications dans les contrôleurs
4. **Protection CSRF**: Désactivée pour API (utilise tokens)
5. **Hachage des mots de passe**: Bcrypt
6. **Soft Deletes**: Pour la récupération de données

### Bonnes pratiques

- Validation stricte des données
- Vérification des permissions à chaque action
- Tokens avec expiration
- Logs des erreurs

## Performance

### Optimisations

1. **Eager Loading**: Chargement des relations nécessaires
2. **Pagination**: Pour les listes importantes
3. **Indexes**: Sur les colonnes fréquemment recherchées
4. **Scopes**: Requêtes réutilisables

### Exemple

```php
// Eager loading
Course::with(['instructor', 'category'])->get();

// Pagination
Course::paginate(15);
```

## Tests

### Structure recommandée

```
tests/
├── Feature/
│   └── Api/          # Tests d'intégration API
└── Unit/
    └── Services/     # Tests unitaires des services
```

## Documentation

- **API Documentation**: `API_DOCUMENTATION.md`
- **Database Modeling**: `DATABASE_MODELING.md`
- **UML Diagrams**: `UML_DIAGRAM.md`

## Évolutivité

### Points d'extension

1. **Services**: Ajout de nouveaux services pour la logique métier
2. **Events/Listeners**: Pour les actions asynchrones
3. **Jobs/Queues**: Pour les tâches longues
4. **Caching**: Pour améliorer les performances

### Scalabilité

- Architecture modulaire
- Séparation des responsabilités
- Code réutilisable
- Documentation complète

## Conclusion

Cette architecture suit les principes SOLID et les bonnes pratiques Laravel, garantissant un code **propre**, **scalable** et **maintenable**.

