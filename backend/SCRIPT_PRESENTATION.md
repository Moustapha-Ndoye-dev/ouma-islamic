# Script de presentation — Backend Ouma Islamic Academy

> Duree totale : ~5 minutes. Chaque section indique ce qu'il faut montrer a l'ecran et ce qu'il faut dire.

---

## [0:00 – 0:50] Introduction

**Ce que tu montres :** L'explorateur de fichiers sur la racine de `backend/` avec les dossiers `app`, `database`, `routes`, `tests` visibles.

**Ce que tu dis :**

« Bonjour. Je presente la partie backend de mon projet Ouma Islamic Academy.

C'est une API REST developpee avec le framework Laravel 12. Elle sert a gerer tout le cote serveur d'une plateforme d'apprentissage islamique : les etudiants, les cours academiques, les lecons, les inscriptions, ainsi qu'un module tres specifique de suivi coranique qui permet de valider la memorisation et la recitation, verset par verset.

Le systeme gere egalement les notifications pour les eleves et les statistiques de progression en temps reel pour le tableau de bord.

L'API est concue pour etre consommee par un frontend moderne de maniere totalement securisee et isolee par utilisateur. »

---

## [0:50 – 1:50] Architecture des dossiers

**Ce que tu montres :** Tu deplies le dossier `app/` ; tu pointes chaque sous-dossier avec la souris. Tu ouvres `database/migrations/2025_12_10_194019_create_courses_table.php` une seconde pour l'apercu.

**Ce que tu dis :**

« Cote organisation du code, tout suit la structure MVC de Laravel.

Le dossier `routes` contient le fichier `api.php` : c'est notre point d'entree. C'est la qu'on definit tous les endpoints et qu'on applique les middlewares de securite.

La securite passe par le middleware `auth:sanctum` de Laravel. Plutot que d'avoir un fichier middleware personnalise, Sanctum est configure au niveau du framework et applique directement dans les routes. Il intercepte chaque requete protegee, verifie le token Bearer, et identifie l'utilisateur.

Le dossier `app/Http/Controllers/Api` contient la logique de traitement des requetes : on y recupere les parametres, on appelle les services et les modeles, et on construit la reponse JSON standardisee.

Le dossier `app/Models` contient l'acces a la base via l'ORM Eloquent : chaque fichier definit une entite — Cours, Lecon, Verset, Inscription — et gere les relations entre elles.

Le dossier `app/Http/Requests` centralise la validation des donnees entrantes pour garantir que les informations recues sont conformes avant d'arriver au controller.

Le dossier `app/Policies` contient les regles d'autorisation : qui a le droit de faire quoi. Par exemple, seul un admin peut supprimer un cours.

Le dossier `app/Services` isole la logique metier complexe : calcul de progression, gestion des inscriptions, memorisation du Coran.

Enfin, le dossier `database/migrations` decrit toutes nos tables et leurs relations : c'est la reference de notre modele de donnees. On a 16 migrations au total, couvrant 10 entites. »

---

## [1:50 – 3:10] Demonstration technique

**Ce que tu montres :**
1. Dans le terminal : `php artisan serve` (ou montre la ligne si deja lance).
2. Ouvre `routes/api.php` a l'ecran et fais defiler lentement.
3. (Optionnel) Si tu as Postman ou un navigateur, montre un JSON de reponse rapide de `http://localhost:8000/api/v1/courses`.

**Ce que tu dis :**

« Je lance le serveur avec la commande Artisan `php artisan serve`.

Une fois demarre, nous pouvons voir dans le fichier `api.php` toute la cartographie de notre API. J'ai organise les routes en deux groupes clairement separes.

Le premier groupe : les routes publiques. Elles permettent de consulter le catalogue de cours, les categories et les sourates du Coran, sans aucune authentification. N'importe quel visiteur peut naviguer dans le contenu pedagogique.

Le deuxieme groupe : les routes protegees, enveloppees dans le middleware `auth:sanctum`. Ici on retrouve toute la gestion des inscriptions, la progression des lecons, le suivi de memorisation du Coran verset par verset, l'upload de fichiers, et les notifications.

On y voit clairement les modules : `/v1/enrollments` pour les inscriptions, `/v1/lesson-progress` pour le suivi des lecons, `/v1/quran-verses/{verse}/memorize` pour la memorisation, `/v1/notifications` pour les alertes.

En situation de developpement, on peut tester ces endpoints pour verifier le comportement de l'API. Pour les routes protegees, on utilise un token personnel obtenu apres connexion. Cela permet de valider toute la logique metier et les calculs de progression avant meme d'avoir finalise l'interface utilisateur. »

---

## [3:10 – 4:10] Securite et integration

**Ce que tu montres :** Tu restes sur `routes/api.php` ; tu scrolles jusqu'a la section `Route::middleware('auth:sanctum')` ; tu surligne une ligne de route protegee pendant 10 secondes.

**Ce que tu dis :**

« Sur le plan securite, l'API utilise Laravel Sanctum pour une authentification par token ultra-legere et securisee. A chaque requete, le token Bearer est verifie automatiquement.

Chaque entree est validee rigoureusement par des classes Form Request dediees avant d'etre traitee — par exemple, pour creer un cours, le titre est obligatoire, le slug doit etre unique, le niveau doit etre parmi les valeurs autorisees. Cela evite toute injection ou donnee malformee.

L'authentification permet non seulement d'identifier l'eleve, mais aussi d'isoler ses donnees personnelles de progression — c'est le principe d'isolation par utilisateur. Un etudiant ne peut jamais acceder ou modifier les statistiques de memorisation d'un autre utilisateur. Chaque requete protegee ne retourne que les donnees du demandeur.

L'API utilise aussi des Policies pour l'autorisation fine : seul un admin peut supprimer un cours ou gerer les categories. Un etudiant ne peut s'inscrire que s'il a le role `student`.

Comme on le voit ici, chaque module est monte sous un chemin clair : par exemple `/v1/lessons` pour le contenu pedagogique, ou `/v1/quran-verses` pour le suivi spirituel. Cette structure rend le code lisible et facilement maintenable. »

---

## [4:10 – 4:55] Tests et conclusion

**Ce que tu montres :** Tu deplies le dossier `tests/Feature` dans l'explorateur ; tu ouvres `AuthenticationTest.php` pendant quelques secondes pour montrer les noms des methodes de test.

**Ce que tu dis :**

« Pour garantir la qualite, le projet inclut une suite de tests automatises. Nous avons trois fichiers de tests fonctionnels qui couvrent les scenarios critiques.

Le premier fichier, `AuthenticationTest`, verifie qu'un utilisateur peut s'inscrire, se connecter, que la connexion echoue avec un mauvais mot de passe, que les routes protegees refusent les requetes sans token, et que la deconnexion fonctionne.

Le deuxieme fichier, `CourseEnrollmentTest`, verifie qu'un etudiant peut s'inscrire a un cours, qu'une double inscription est refusee, qu'un etudiant ne voit que ses propres inscriptions, et qu'un administrateur ne peut pas s'inscrire.

Le troisieme fichier, `LessonProgressTest`, verifie la creation et la consultation de la progression.

Ces tests utilisent une base de donnees en memoire : chaque test part d'une base vide, cree ses donnees via les factories, execute les requetes HTTP, et verifie les reponses JSON et l'etat de la base.

En resume, ce backend fournit une API REST structuree selon le pattern MVC : routes, controllers, modeles Eloquent, avec des couches supplementaires de validation, d'autorisation et de services metier. Le systeme est concu pour etre consomme par n'importe quel client : application web, mobile ou tablette.

Voila pour ma presentation de la partie backend d'Ouma Islamic Academy. Je vous remercie pour votre attention et je suis disponible pour vos questions. »

---

## Aide-memoire — Ce qu'il faut montrer a chaque moment

| Timing | Ecran | Geste |
|--------|-------|-------|
| 0:00 | Racine `backend/` dans l'explorateur | Pointer `app`, `database`, `routes`, `tests` |
| 0:50 | Deplier `app/` | Pointer `Controllers/Api`, `Models`, `Requests`, `Policies`, `Services` |
| 1:10 | Ouvrir `database/migrations/` | Montrer la liste des 16 fichiers |
| 1:30 | Ouvrir une migration (ex: `create_courses_table.php`) | Montrer les colonnes et cles etrangeres |
| 1:50 | Terminal | Taper `php artisan serve` |
| 2:00 | Ouvrir `routes/api.php` | Defiler lentement du haut vers le bas |
| 2:30 | (Optionnel) Navigateur ou Postman | `GET http://localhost:8000/api/v1/courses` |
| 3:10 | `routes/api.php` section protegee | Surligner `Route::middleware('auth:sanctum')` |
| 4:10 | Deplier `tests/Feature/` | Ouvrir `AuthenticationTest.php` |
| 4:40 | Rester sur le test | Montrer les noms de methodes (`test_un_utilisateur_peut_sinscrire`, etc.) |
