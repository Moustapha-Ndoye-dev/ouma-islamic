# Clean Architecture - Simple & Minimaliste

## 📋 Vue d'ensemble

Cette architecture est **simple, efficace et minimaliste**. Elle suit les principes de Clean Architecture sans complexité inutile.

## 🏗️ Structure Simple

```
src/
├── core/                    # Cœur métier (Domain)
│   ├── entities/           # Entités simples (User, Course)
│   ├── repositories/       # Interfaces des repositories
│   └── services/          # Interfaces des services
│
├── services/               # Implémentations (Infrastructure)
│   ├── auth.service.ts    # Service d'authentification
│   └── user.repository.ts # Repository utilisateur
│
├── use-cases/              # Cas d'utilisation (Application)
│   └── auth/
│       ├── login.use-case.ts
│       └── register.use-case.ts
│
└── hooks/                  # Hooks React (Presentation)
    └── useAuth.simple.ts   # Hook d'authentification
```

## 🎯 Les 3 Couches Principales

### 1. Core (Domain) - Le Cœur Métier

**Rôle** : Définit les entités et les contrats (interfaces)

```typescript
// core/entities/User.ts
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

// core/repositories/UserRepository.ts
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<User>;
}
```

**Principe** : Le core ne dépend de rien, tout dépend du core.

### 2. Services (Infrastructure) - Les Implémentations

**Rôle** : Implémente les interfaces du core

```typescript
// services/user.repository.ts
export class UserRepositoryImpl implements UserRepository {
  async findById(id: string): Promise<User | null> {
    // Implémentation avec localStorage
  }
}
```

**Principe** : Implémente les contrats définis dans le core.

### 3. Use Cases (Application) - La Logique Métier

**Rôle** : Orchestre les opérations métier

```typescript
// use-cases/auth/login.use-case.ts
export class LoginUseCase {
  constructor(private authService: AuthService) {}
  
  async execute(request: LoginRequest): Promise<LoginResponse> {
    // 1. Valider
    // 2. Appeler le service
    // 3. Retourner le résultat
  }
}
```

**Principe** : Contient la logique métier, utilise les services.

## 📖 Exemple Complet : Login

### 1. Définir l'entité (Core)

```typescript
// core/entities/User.ts
export interface User {
  id: string;
  email: string;
  // ...
}
```

### 2. Définir l'interface (Core)

```typescript
// core/services/AuthService.ts
export interface AuthService {
  login(email: string, password: string): Promise<{ user: User; token: AuthToken }>;
}
```

### 3. Implémenter (Services)

```typescript
// services/auth.service.ts
export class AuthServiceImpl implements AuthService {
  async login(email: string, password: string) {
    // Logique d'authentification
  }
}
```

### 4. Créer le Use Case

```typescript
// use-cases/auth/login.use-case.ts
export class LoginUseCase {
  constructor(private authService: AuthService) {}
  
  async execute(request: LoginRequest) {
    // Valider + Appeler authService
  }
}
```

### 5. Utiliser dans un Hook

```typescript
// hooks/useAuth.simple.ts
export const useAuth = () => {
  const loginUseCase = new LoginUseCase(authService);
  
  const login = async (email: string, password: string) => {
    const result = await loginUseCase.execute({ email, password });
    // Stocker le token, naviguer, etc.
  };
  
  return { login, loading, error };
};
```

### 6. Utiliser dans un Composant

```typescript
// Dans votre composant
const LoginPage = () => {
  const { login, loading, error } = useAuth();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, password);
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
};
```

## 🔄 Flux de Données

```
Composant React
    ↓
Hook (useAuth)
    ↓
Use Case (LoginUseCase)
    ↓
Service (AuthService)
    ↓
Repository (UserRepository)
    ↓
localStorage / API
```

## ✅ Avantages de cette Architecture

1. **Simple** : Facile à comprendre et maintenir
2. **Testable** : Chaque couche testable indépendamment
3. **Flexible** : Facile de changer d'implémentation
4. **Scalable** : Facile d'ajouter de nouvelles fonctionnalités
5. **Propre** : Séparation claire des responsabilités

## 🎓 Principes Clés

### 1. Dépendances vers l'intérieur

```
Presentation → Use Cases → Services → Core
```

Le core ne dépend de rien, tout dépend du core.

### 2. Interfaces dans le Core

Les interfaces sont définies dans `core/`, les implémentations dans `services/`.

### 3. Use Cases pour la Logique Métier

Toute la logique métier passe par les use cases.

### 4. Hooks pour la Presentation

Les hooks connectent les use cases à React.

## 📝 Comment Ajouter une Nouvelle Fonctionnalité

### Exemple : Ajouter "Get User Profile"

1. **Core** : L'interface existe déjà dans `UserRepository.findById()`

2. **Use Case** : Créer `use-cases/user/get-profile.use-case.ts`
```typescript
export class GetProfileUseCase {
  constructor(private userRepo: UserRepository) {}
  
  async execute(userId: string): Promise<User> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error("User not found");
    return user;
  }
}
```

3. **Hook** : Créer `hooks/useProfile.ts`
```typescript
export const useProfile = () => {
  const [user, setUser] = useState<User | null>(null);
  
  const loadProfile = async (userId: string) => {
    const useCase = new GetProfileUseCase(userRepo);
    const profile = await useCase.execute(userId);
    setUser(profile);
  };
  
  return { user, loadProfile };
};
```

4. **Composant** : Utiliser le hook
```typescript
const ProfilePage = () => {
  const { user, loadProfile } = useProfile();
  // ...
};
```

## 🔒 Sécurité

### Validation

- Dans les **Use Cases** : Validation des inputs
- Dans les **Services** : Vérification des permissions

### Exemple

```typescript
// use-cases/auth/login.use-case.ts
async execute(request: LoginRequest) {
  // Valider
  if (!request.email || !request.password) {
    throw new Error("Email and password required");
  }
  
  // Appeler le service
  return await this.authService.login(...);
}
```

## 🚀 Performance

### Optimisations

1. **Singleton** : Services créés une seule fois
2. **Lazy Loading** : Charger les use cases à la demande
3. **Caching** : Utiliser React Query pour le cache

## 📚 Structure Recommandée par Feature

Pour une feature complète :

```
feature/
├── core/
│   └── entities/
│       └── Feature.ts
├── services/
│   └── feature.service.ts
├── use-cases/
│   └── feature/
│       ├── create.use-case.ts
│       ├── get.use-case.ts
│       └── update.use-case.ts
└── hooks/
    └── useFeature.ts
```

## 🎯 Checklist pour une Nouvelle Feature

- [ ] Définir l'entité dans `core/entities/`
- [ ] Définir l'interface dans `core/repositories/` ou `core/services/`
- [ ] Implémenter dans `services/`
- [ ] Créer le use case dans `use-cases/`
- [ ] Créer le hook dans `hooks/`
- [ ] Utiliser dans un composant

## 💡 Conseils

1. **Gardez simple** : Ne compliquez pas inutilement
2. **Une responsabilité** : Chaque fichier a un rôle clair
3. **Interfaces d'abord** : Définissez les contrats avant les implémentations
4. **Testez** : Testez chaque couche indépendamment
5. **Documentez** : Commentez ce qui n'est pas évident

## 📖 Ressources

- [Clean Architecture - Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)

---

**Architecture simple, propre et efficace ! 🎉**

