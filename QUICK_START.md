# 🚀 Guide de Démarrage Rapide

## Architecture Simple et Propre

Cette architecture suit les principes de **Clean Architecture** de manière **simple et minimaliste**.

## 📁 Structure en 3 Couches

```
src/
├── core/          # Entités et interfaces (ne change jamais)
├── services/      # Implémentations (peut changer)
└── use-cases/     # Logique métier (orchestration)
```

## 💡 Utilisation Rapide

### Exemple : Login

```typescript
// 1. Dans votre composant
import { useAuth } from "@/hooks/useAuth.simple";

const LoginPage = () => {
  const { login, loading, error } = useAuth();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {error && <p>{error}</p>}
      <button disabled={loading}>Se connecter</button>
    </form>
  );
};
```

C'est tout ! Le hook gère tout automatiquement.

## 🎯 Comment ça marche ?

### Flux Simple

```
Composant → Hook → Use Case → Service → Repository → Storage
```

1. **Composant** : Affiche l'UI
2. **Hook** : Connecte React aux use cases
3. **Use Case** : Logique métier
4. **Service** : Implémentation concrète
5. **Repository** : Accès aux données

## ✨ Avantages

- ✅ **Simple** : Facile à comprendre
- ✅ **Propre** : Code organisé
- ✅ **Testable** : Chaque partie testable
- ✅ **Flexible** : Facile à modifier

## 📚 Documentation Complète

Voir `CLEAN_ARCHITECTURE.md` pour plus de détails.

