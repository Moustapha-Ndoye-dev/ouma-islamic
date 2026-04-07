<div align="center">
  <img src="https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=1200&h=300" alt="Ouma Islamic API Banner" />
</div>

<h1 align="center">🌙 Ouma Islamic Academy (API RESTful Backend)</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel%2012-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 12" />
  <img src="https://img.shields.io/badge/PHP%208.2-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 8.2" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Sanctum-Security-green?style=for-the-badge&logo=shield" alt="Laravel Sanctum" />
</p>

<p align="center">
  <strong>L'épine dorsale en lecture seule et gestion des données analytiques d'Ouma Islamic Academy.</strong>
</p>

---

## 📑 Table des matières
- [Le Cœur du Système](#-le-cœur-du-système)
- [Fonctionnalités Exposées (Endpoints)](#-fonctionnalités-exposées-endpoints)
- [Stack Technique & Sécurité](#-stack-technique--sécurité)
- [Déploiement Local](#-déploiement-local)
- [Architecture de la Base de Données](#-architecture-de-la-base-de-données)

---

## 🚀 Le Cœur du Système

Le backend **Ouma Islamic API** est un serveur RESTful très performant dont l'accès est minutieusement limité pour répondre aux exigences d'une interface de consultation : il fournit les données structurées des cours coraniques, retient l'état d'évolution des étudiants, et sécurise la vie complète de l'utilisateur.

*(L'API ignore les routes de création superflues en se limitant stricto sensu aux interactions utiles à l'Apprenant).*

---

## ✨ Fonctionnalités Exposées (Endpoints)

- **Gestion Sanctum** : Protection absolue des flux de connexion (`/login`, `/register`, `/logout`).
- **Suivi de Tracé** : Chaque fois que l'utilisateur complète une section (Coran ou Leçons), ce backend sauvegarde précieusement son pourcentage et l'historise de manière inaltérable grâce au concept des "Progress Services".
- **Notifications Engine** : Gestion d'alertes via interface Base de Données afin de notifier les utilisateurs (ex: nouvelles étapes débloquées).
- **Contrôleurs Purgés** : Les accès et codes sources permettant l'altération majeure (CRUD créatif) ont été limités sur cette API publique afin de garantir la sérénité des contenus (Lecture et Progression Seules).

---

## 🛠 Stack Technique & Sécurité

- **Logique Métier** : MVC pattern imposé par le standard Laravel. Utilisation intensive des FormRequests afin d'empêcher les failles (Injection / XSS).
- **Authentification** : Gestion des tokens "Stateful" & "Stateless" via `Laravel Sanctum`.
- **Ressources API** : Transformations poussées (`JsonResources`) afin de formater précisément le JSON fourni à la couche front-end (React).
- **Politiques de Gate (Policies)** : Protègent silencieusement les mutations des données (Seul un étudiant lié à ses inscriptions).

---

## 🖥 Déploiement Local

### 1️⃣ Installation
Naviguez vers le dossier backend puis effectuez l'installation des dépendances PHP :
```bash
composer install
```

### 2️⃣ Configuration
Préparez votre environnement local (`.env`) en paramétrant l'URL locale à envoyer et validez de configurer la DB :
```bash
cp .env.example .env
php artisan key:generate
```

Assurez-vous d'éditer votre base de données dans `.env` :
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=votre_db
DB_USERNAME=root
DB_PASSWORD=
```

### 3️⃣ Base de Données
Formatez vos schémas et intégrez les données par défaut de l'Académie Coranique (Cours, Sourates) :
```bash
php artisan migrate --seed
```

### 4️⃣ Lancer le Serveur
Pour alimenter l'appli React, l'hôte devra être démarré localement :
```bash
php artisan serve
```

---

## 🗄 Architecture de la Base de Données

Le système maintient son efficacité au travers de plusieurs tables interconnectées clés :
- `users` : Centralise tous les paramètres des inscrits.
- `courses` & `lessons` : Les programmes hiérarchiques.
- `enrollments` : Le pivot de l'accès aux cours.
- `quran_verse_progress` & `lesson_progress` : Tables de statistiques sur la réussite avec timestamps précis.

<br>
<p align="center">
  <i>Moteur sécurisé d'Ouma Islamic Academy - « Bismillāhi r-Raḥmāni r-Raḥīm »</i>
</p>
