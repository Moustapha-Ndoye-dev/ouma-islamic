<div align="center">
  <img src="docs/readme-banner.png" alt="Ouma Islamic — plateforme d'apprentissage du Coran" width="100%" />
</div>

<h1 align="center">Ouma Islamic</h1>

<p align="center">
  Plateforme d’apprentissage du <strong>Coran</strong> et des cours associés — interface <strong>React</strong> et API <strong>Laravel</strong>.
</p>

<p align="center">
  <a href="https://github.com/Moustapha-Ndoye-dev/ouma-islamic">
    <img src="https://img.shields.io/badge/GitHub-ouma--islamic-181717?style=for-the-badge&logo=github" alt="Dépôt GitHub" />
  </a>
  <img src="https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 12" />
  <img src="https://img.shields.io/badge/PHP-8.2-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 8.2" />
  <img src="https://img.shields.io/badge/Sanctum-API-1B1F23?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel Sanctum" />
</p>

---

## Sommaire

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Prérequis](#prérequis)
- [Installation rapide](#installation-rapide)
- [Structure du dépôt](#structure-du-dépôt)
- [API (aperçu)](#api-aperçu)
- [Licence](#licence)

---

## Aperçu

**Ouma Islamic** est une application web full stack pensée pour l’apprentissage et le suivi pédagogique autour du **Coran** et des **cours** (inscriptions, leçons, progression). Le frontend est une SPA **React** servie par **Vite** ; le backend expose une **API REST** sous **Laravel 12**, avec authentification par jetons via **Laravel Sanctum**.

---

## Fonctionnalités

- **Authentification** : inscription, connexion, déconnexion, profil utilisateur (`/me`).
- **Catalogue** : catégories et cours (consultation publique ; création / mise à jour selon rôles et routes protégées).
- **Parcours étudiant** : inscriptions aux cours, démarrage de parcours, suivi de progression sur les leçons.
- **Coran** : consultation des sourates et versets ; progression de mémorisation côté API (parcours séquentiel selon les règles métier).
- **Notifications** : support des notifications applicatives (canal base de données côté Laravel).

*(Le détail des endpoints est défini dans `backend/routes/api.php`.)*

---

## Architecture

| Couche | Technologie |
|--------|-------------|
| Interface | React 18, React Router, TanStack Query, composants UI (Radix / shadcn), Tailwind CSS |
| Build frontend | Vite 5, TypeScript |
| API | Laravel 12, PHP 8.2 |
| Auth API | Laravel Sanctum (`auth:sanctum` sur les routes protégées) |
| Données | MySQL (ou SGBD supporté par Laravel), migrations et seeders dans `backend/database/` |

Le client HTTP (Axios) dialogue avec l’API en **`/api/v1`** (préfixe Laravel + groupe `v1`).

---

## Prérequis

- **Node.js** 18+ (recommandé LTS)
- **PHP** 8.2+ et **Composer**
- **MySQL** (ou autre driver configuré dans Laravel)
- Extensions PHP usuelles pour Laravel (openssl, pdo, mbstring, etc.)

---

## Installation rapide

### 1. Cloner le dépôt

```bash
git clone https://github.com/Moustapha-Ndoye-dev/ouma-islamic.git
cd ouma-islamic
```

### 2. Frontend (racine du projet)

```bash
npm install
npm run dev
```

Par défaut, le serveur de développement Vite utilise le port **8081** (voir `vite.config.ts`).

Variables d’environnement côté frontend : copier **`.env.example`** vers **`.env`** et renseigner les clés optionnelles (API Claude, Eleven Labs, URL de l’API).

### 3. Backend (`backend/`)

```bash
cd backend
composer install
copy .env.example .env   # sous Windows PowerShell : Copy-Item .env.example .env
php artisan key:generate
```

Configurer la base dans `.env`, puis :

```bash
php artisan migrate --seed
php artisan serve
```

Adapter l’URL de l’API côté frontend (variables d’environnement / constantes) pour pointer vers l’instance Laravel (souvent `http://127.0.0.1:8000`).

Pour plus de détails sur l’API, voir **`backend/README.md`**.

---

## Structure du dépôt

```
ouma-islamic/
├── docs/
│   └── readme-banner.png      # Bannière utilisée en tête de ce README
├── src/                       # Application React (pages, composants, services API)
├── public/                    # Assets statiques
├── backend/                   # API Laravel (contrôleurs, modèles, migrations, tests)
├── package.json               # Scripts et dépendances frontend
└── README.md                  # Ce fichier
```

---

## API (aperçu)

- **Préfixe** : `/api/v1`
- **Public** : inscription, connexion, catalogue cours/catégories, lecture Coran (sourates / versets).
- **Protégé** (Bearer token Sanctum) : déconnexion, profil, gestion cours/leçons selon permissions, inscriptions, progression leçons / versets, notifications.

Fichier de référence : **`backend/routes/api.php`**.

---

## Licence

Projet développé dans un cadre privé / académique — droits réservés sauf mention contraire dans le dépôt.

<p align="center">
  <i>« Chercher la science est une obligation pour tout musulman. »</i><br />
  <small>(hadith rapporté par Ibn Majah)</small>
</p>
