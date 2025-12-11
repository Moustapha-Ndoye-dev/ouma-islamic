# Refactoring Documentation

## Vue d'ensemble

Ce document décrit la refactorisation complète effectuée sur le projet Al-Quran Academy pour améliorer la maintenabilité, la réutilisabilité et la structure du code.

## Structure de refactoring

### 1. Configuration centralisée (`src/config/`)

#### `routes.ts`
- Centralise toutes les routes de l'application
- Fournit des fonctions helper pour générer des routes dynamiques
- Facilite la maintenance et évite les erreurs de typo

#### `constants.ts`
- Toutes les constantes de l'application (noms, valeurs, configurations)
- Types exportés pour une meilleure sécurité de type
- Configuration API, validation, storage keys, etc.

#### `queryClient.ts`
- Configuration centralisée de React Query
- Options par défaut pour les queries et mutations
- Facilite la gestion du cache et des erreurs

#### `appRoutes.tsx`
- Composant centralisé pour toutes les routes React Router
- Séparation claire entre configuration et implémentation
- Facilite l'ajout/modification de routes

### 2. Types centralisés (`src/types/`)

#### `index.ts`
- Tous les types TypeScript de l'application
- Types pour User, Auth, Course, Lesson, Dashboard, etc.
- Types d'API et de formulaires
- Évite la duplication de types

### 3. Hooks personnalisés (`src/hooks/`)

#### `useAuth.ts`
- Gestion centralisée de l'authentification
- Fonctions login, register, socialLogin, logout
- Gestion des états de chargement et d'erreur
- Réutilisable dans toute l'application

#### `useForm.ts`
- Hook générique pour la gestion de formulaires
- Validation intégrée
- Gestion des erreurs et des champs touchés
- Réduit la duplication de code dans les formulaires

### 4. Composants réutilisables (`src/components/auth/`)

#### `AuthPromoSection.tsx`
- Section promotionnelle réutilisable pour Login/Register
- Extrait la logique dupliquée
- Facilite la maintenance du design

#### `SocialLoginButtons.tsx`
- Boutons de connexion sociale réutilisables
- Support Google et GitHub
- Facilement extensible pour d'autres providers

### 5. Utilitaires (`src/utils/`)

#### `validation.ts`
- Fonctions de validation réutilisables
- Validation d'email, mot de passe
- Validateurs pour les formulaires Login et Register
- Messages d'erreur cohérents

## Bénéfices du refactoring

### 1. Maintenabilité
- Code mieux organisé et structuré
- Facilite la localisation et la modification du code
- Réduction de la duplication

### 2. Réutilisabilité
- Composants et hooks réutilisables
- Logique métier centralisée
- Facilite l'ajout de nouvelles fonctionnalités

### 3. Type Safety
- Types centralisés et cohérents
- Meilleure autocomplétion IDE
- Détection d'erreurs à la compilation

### 4. Testabilité
- Hooks et utilitaires facilement testables
- Séparation des responsabilités
- Mocking simplifié

### 5. Performance
- Configuration optimisée de React Query
- Réduction de la duplication de code
- Meilleure gestion du cache

## Exemples d'utilisation

### Utilisation des routes
```typescript
import { ROUTES } from "@/config/routes";

// Navigation
navigate(ROUTES.STUDENT_DASHBOARD);
navigate(ROUTES.COURSE_DETAIL("123"));
```

### Utilisation des hooks
```typescript
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "@/hooks/useForm";

const { login, isLoading, error } = useAuth();
const form = useForm({
  initialValues: { email: "", password: "" },
  validate: validateLoginForm,
  onSubmit: login,
});
```

### Utilisation des constantes
```typescript
import { APP_CONFIG, FEATURES, STATS } from "@/config/constants";

const appName = APP_CONFIG.NAME;
const totalStudents = STATS.TOTAL_STUDENTS;
```

## Migration des fichiers existants

### Avant
- Routes hardcodées dans App.tsx
- Constantes dispersées dans les composants
- Logique d'authentification dupliquée
- Types dupliqués dans plusieurs fichiers

### Après
- Routes centralisées dans `config/routes.ts`
- Constantes dans `config/constants.ts`
- Logique d'authentification dans `hooks/useAuth.ts`
- Types centralisés dans `types/index.ts`

## Prochaines étapes recommandées

1. **API Layer**: Créer une couche API centralisée
2. **Error Handling**: Système de gestion d'erreurs global
3. **Loading States**: Composants de chargement réutilisables
4. **Testing**: Ajouter des tests unitaires pour les hooks et utilitaires
5. **Documentation**: Documenter les composants avec Storybook

## Notes importantes

- Tous les imports utilisent les alias `@/` pour une meilleure lisibilité
- Les types sont exportés depuis les fichiers de configuration pour éviter les imports circulaires
- La validation est centralisée mais peut être étendue facilement
- Les composants sont conçus pour être facilement testables et maintenables

