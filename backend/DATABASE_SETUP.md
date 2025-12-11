# 🗄️ Configuration de la Base de Données MySQL

## ✅ Configuration Terminée

La base de données MySQL a été configurée avec succès.

### Paramètres de Configuration

**Fichier :** `.env`

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ouma
DB_USERNAME=root
DB_PASSWORD=
```

### Base de Données

- **Nom :** `ouma`
- **Charset :** `utf8mb4`
- **Collation :** `utf8mb4_unicode_ci`

## 📋 Commandes Utiles

### Créer la base de données manuellement

Si la commande automatique ne fonctionne pas, exécutez :

```sql
CREATE DATABASE IF NOT EXISTS ouma 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

### Vérifier la connexion

```bash
php artisan db:show
```

### Exécuter les migrations

```bash
php artisan migrate
```

### Réinitialiser la base de données

```bash
php artisan migrate:fresh
```

### Voir le statut des migrations

```bash
php artisan migrate:status
```

## 🔧 Configuration MySQL

### Prérequis

- MySQL installé et démarré
- Utilisateur `root` configuré (ou modifier `DB_USERNAME` et `DB_PASSWORD` dans `.env`)

### Vérifier que MySQL fonctionne

```bash
mysql --version
```

### Se connecter à MySQL

```bash
mysql -u root -p
```

### Lister les bases de données

```sql
SHOW DATABASES;
```

### Utiliser la base de données

```sql
USE ouma;
```

### Voir les tables

```sql
SHOW TABLES;
```

## 📊 Structure de la Base de Données

Une fois les migrations exécutées, la base de données contiendra :

1. `users` - Utilisateurs
2. `categories` - Catégories de cours
3. `courses` - Cours
4. `lessons` - Leçons
5. `verses` - Versets
6. `enrollments` - Inscriptions
7. `lesson_progress` - Progression des leçons
8. `subscriptions` - Abonnements

## ⚠️ Notes Importantes

1. **Sécurité** : En production, utilisez un utilisateur MySQL dédié avec des permissions limitées
2. **Mot de passe** : Si votre MySQL a un mot de passe, modifiez `DB_PASSWORD` dans `.env`
3. **Port** : Si MySQL utilise un port différent, modifiez `DB_PORT` dans `.env`
4. **Host** : Pour un serveur distant, modifiez `DB_HOST` dans `.env`

## 🚀 Prochaines Étapes

1. ✅ Configuration MySQL terminée
2. ✅ Base de données "ouma" créée
3. ✅ Migrations exécutées
4. ⏭️ Créer les modèles Eloquent
5. ⏭️ Créer les factories et seeders

## 📝 Script de Création

Un script `create_database.php` est disponible pour créer la base de données :

```bash
php create_database.php
```

Ce script crée automatiquement la base de données avec le bon charset et collation.

---

**Configuration créée le :** 2025-12-10
**Base de données :** ouma
**SGBD :** MySQL

