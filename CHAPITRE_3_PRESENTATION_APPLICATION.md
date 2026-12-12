# Chapitre 3 : Présentation et préparation de l’application

## Introduction

Ce chapitre présente l’application Kiri Kita dans son état actuel et décrit les préparatifs nécessaires à son déploiement. Le projet a été amorcé à partir du dépôt public [Mern_Training de Jaswanth Badipati](https://github.com/jaswanthbadipati/Mern_Training). Ce dépôt de départ est une application MERN orientée vers la gestion administrative : il propose des opérations CRUD sur les utilisateurs, les produits et les commandes, ainsi qu’un tableau de bord. Le code présent dans le dépôt de travail a depuis été adapté et enrichi pour répondre au besoin d’une boutique en ligne Kiri Kita.

Il convient donc de distinguer le socle initial de l’application réellement étudiée dans ce mémoire. Le dépôt d’origine documente une interface d’administration React, une API Express et une base MongoDB. La version actuelle conserve cette organisation générale, mais ajoute le parcours d’achat public, l’authentification, la gestion du contenu de la boutique, les promotions, les statistiques, les images et les éléments nécessaires à la conteneurisation et à la livraison continue.

## 3.1. Présentation de l’application existante

Kiri Kita est une application web de commerce électronique composée de deux espaces complémentaires : une boutique destinée aux visiteurs et aux clients, et un espace d’administration réservé à la gestion de l’activité. La boutique présente un catalogue d’articles comprenant notamment des figurines, des postiches, des cartes postales, des bourses et des porte-bonheur. Elle prend en charge plusieurs langues : français, anglais, japonais et chinois simplifié. Les prix du catalogue courant sont exprimés en francs CFA (XAF).

Un visiteur peut consulter la page d’accueil et les fiches produits. Pour passer une commande et consulter son historique, il doit disposer d’un compte. L’inscription et la connexion s’appuient sur des codes transmis par courrier électronique. Une fois connecté, le client peut gérer son panier, renseigner une adresse de livraison, sélectionner le mode de paiement proposé et suivre l’évolution de ses commandes. Le site permet également de déposer un avis sur un produit et de s’inscrire à une newsletter avec consentement.

L’espace d’administration, accessible sous le chemin `/admin`, est protégé par un contrôle d’accès et une authentification renforcée par code électronique. Il permet notamment de gérer les utilisateurs, les produits, les commandes, les promotions, les paramètres de la vitrine et les médias d’inspiration. Un tableau de bord présente des indicateurs et des graphiques. Les images des produits et certains médias de la vitrine sont téléversés puis servis par le backend.

Le dépôt source [Mern_Training](https://github.com/jaswanthbadipati/Mern_Training) décrit un système CRUD destiné à un usage administratif interne. Il présente la gestion des utilisateurs, produits et commandes comme son périmètre principal, et cite entre autres l’authentification JWT, les téléversements d’images, les statistiques, Docker et le déploiement comme des améliorations possibles. Dans la version Kiri Kita étudiée ici, plusieurs de ces éléments sont intégrés au fonctionnement de la boutique. Cette évolution constitue une adaptation du socle existant et non une description inchangée du dépôt d’origine.

## 3.2. Objectifs et fonctionnalités principales

L’objectif fonctionnel est de mettre à disposition une boutique en ligne administrable, depuis laquelle les clients peuvent parcourir un catalogue et effectuer un parcours de commande, tandis que le responsable du site gère les données commerciales depuis une interface dédiée.

Les fonctionnalités visibles dans le code actuel se répartissent comme suit :

| Domaine | Fonctionnalités |
|---|---|
| Vitrine | Page d’accueil, produits mis en avant, galerie de médias d’inspiration, navigation par fiche produit et affichage multilingue. |
| Catalogue | Consultation des produits, catégories, prix, disponibilité, stock, images et promotions datées. |
| Comptes clients | Inscription, vérification de l’adresse électronique, connexion avec code, gestion de la session et accès protégé aux commandes. |
| Achat | Panier, saisie des informations de livraison, création de commande, choix entre paiement simulé et paiement à la livraison. |
| Suivi commercial | Historique des commandes et affichage de leur statut : en attente, confirmée, expédiée, livrée ou annulée. |
| Interaction et communication | Avis sur les produits, inscription à la newsletter et envoi de courriels de vérification, de connexion et de suivi. |
| Administration | Gestion des utilisateurs, des produits et des commandes ; ajout d’images ; paramètres de la vitrine ; statistiques et graphiques. |

Le paiement simulé sert à illustrer le parcours de commande et peut marquer une commande comme payée dans le cadre de la démonstration. Il ne déclenche aucun débit bancaire et ne communique avec aucun prestataire de paiement. Le paiement à la livraison conserve le paiement en attente. Cette distinction doit être conservée dans toute présentation du périmètre fonctionnel.

Les promotions sont associées à un pourcentage entier et à une période de validité. Le backend dispose de fonctions dédiées au calcul et à la validation des promotions, ce qui permet d’appliquer les règles côté serveur lors de la consultation ou de la commande. Les informations relatives aux commandes historiques sans devise peuvent être traitées séparément des commandes courantes en XAF dans les statistiques, conformément aux indications du README du projet.

## 3.3. Architecture technique de l’application

L’application suit une architecture client-serveur organisée autour de trois composants principaux : le frontend, l’API backend et la base de données MongoDB. Le frontend communique avec le backend au moyen de requêtes HTTP vers une API de style REST. Le backend valide et traite les requêtes, applique les règles métier, puis lit ou écrit les données avec Mongoose dans MongoDB.

```mermaid
flowchart LR
    C[Client / navigateur] -->|HTTP ou HTTPS| F[Frontend React servi par Nginx]
    F -->|API REST et fichiers /uploads| B[Backend Node.js et Express]
    B -->|Mongoose| D[(MongoDB)]
    B -->|SMTP| M[Service de courrier électronique]
    A[Administrateur] -->|/admin| F
    B -->|images et médias| U[(Volume persistant uploads)]
    D -->|données persistantes| V[(Volume MongoDB)]
```

En mode conteneurisé, Nginx sert les fichiers statiques compilés du frontend et redirige vers le backend les chemins correspondant à l’API ainsi que `/uploads`. Le backend écoute sur le port 5000 à l’intérieur du réseau Docker. MongoDB est accessible depuis le backend sur le réseau privé du projet. Le navigateur n’a donc pas besoin d’accéder directement à MongoDB.

Le backend est structuré en routes, contrôleurs, modèles, middleware et utilitaires. Les routes associent les chemins HTTP aux fonctions de traitement. Les contrôleurs regroupent les opérations liées aux utilisateurs, produits, commandes, authentification, statistiques et paramètres de vitrine. Les modèles Mongoose définissent notamment les entités `User`, `Product`, `Order`, `Review`, `NewsletterSubscriber` et `StorefrontSettings`.

Les routes d’administration relatives aux utilisateurs, produits, commandes et statistiques sont protégées par le middleware `requireAdmin`. Les routes d’authentification et les routes publiques de la boutique sont séparées de ces routes protégées. Les images et médias sont stockés dans le répertoire d’uploads et, en environnement Docker, dans un volume nommé afin qu’ils ne disparaissent pas lors du remplacement du conteneur backend.

## 3.4. Présentation des technologies et dépendances utilisées

| Couche | Technologies relevées dans le dépôt | Rôle |
|---|---|---|
| Interface web | React 19, React Router 7, Vite 8 | Construction de l’interface, navigation côté client et compilation des ressources statiques. |
| Styles et composants | Tailwind CSS 4, `clsx`, `tailwind-merge`, `class-variance-authority`, Lucide React | Mise en forme, composition de classes et icônes. |
| Animation et visualisation | Framer Motion, Recharts | Animations de l’interface et graphiques du tableau de bord. |
| Serveur | Node.js 22, Express 5 | Exécution de l’API HTTP et traitement des requêtes. |
| Persistance | MongoDB 7 en conteneur, Mongoose 9 | Stockage des documents et définition des modèles applicatifs. |
| Authentification et sécurité applicative | JSON Web Token, `bcryptjs`, `express-rate-limit`, CORS | Gestion des jetons de session, hachage de secrets et limitation de certaines requêtes. |
| Courriel et fichiers | Nodemailer, Multer | Envoi des messages électroniques et réception de fichiers téléversés. |
| Conteneurs et serveur web | Docker, Docker Compose, Nginx non privilégié, images Node et Distroless | Construction et exécution des composants dans des environnements séparés. |
| Qualité et livraison | GitHub Actions, Oxlint, tests Node.js, Trivy, Harbor | Vérification statique, tests backend, analyse de vulnérabilités et publication des images. |

Les versions exactes et les plages de versions déclarées sont indiquées dans `frontend/package.json` et `backend/package.json`, et les versions installées sont verrouillées par les fichiers `package-lock.json`. La version de MongoDB déclarée par Compose est `mongo:7`. Les images de production frontend et backend reposent sur Node 22 pour la construction ; l’image finale du frontend utilise Nginx et celle du backend utilise une image Distroless Node non root.

Les principales variables de configuration backend comprennent `MONGODB_URL`, `JWT_SECRET`, `MAIL_USER`, `MAIL_PASS`, `ADMIN_EMAIL`, `FRONTEND_URL`, `ADMIN_LANGUAGE` et `STATS_TIMEZONE`. Le frontend utilise `VITE_API_BASE_URL`. Cette dernière valeur est intégrée lors de la compilation Vite de l’image : pour une nouvelle adresse d’API, il faut reconstruire l’image frontend avec l’argument correspondant. Les identifiants et secrets doivent être fournis par l’environnement de déploiement et ne doivent pas être intégrés au code source.

## 3.5. Présentation de l’organisation du code source

Le dépôt adopte une organisation séparant les applications frontend et backend, à laquelle s’ajoutent les fichiers de déploiement et de documentation.

```text
.
├── backend/
│   ├── src/
│   │   ├── config/          # Connexion MongoDB
│   │   ├── controllers/     # Logique des traitements HTTP
│   │   ├── middleware/      # Authentification et téléversement
│   │   ├── model/           # Schémas et modèles Mongoose
│   │   ├── routes/          # Déclaration des routes API
│   │   └── utils/           # Courriel, fichiers, statistiques, promotions…
│   ├── seed/                # Données et images de démonstration
│   ├── uploads/             # Fichiers téléversés en développement
│   ├── test/                # Tests unitaires backend
│   ├── Dockerfile
│   ├── server.js            # Démarrage de l’API
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Composants partagés et éléments de vitrine
│   │   ├── context/         # États d’authentification, panier et langue
│   │   ├── i18n/            # Traductions
│   │   ├── pages/           # Pages boutique et administration
│   │   ├── services/        # Accès frontend aux ressources API
│   │   └── App.jsx          # Routes principales
│   ├── public/              # Ressources statiques
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .github/workflows/ci.yml # Pipeline de vérification et publication d’images
├── compose.yml              # Environnement local avec Mongo Express
├── compose.prod.yml         # Définition des services de production
└── README.md                 # Instructions du projet
```

Dans le frontend, `App.jsx` définit les parcours de la boutique et le chemin `/admin`. `AdminApp.jsx` orchestre les vues d’administration. Les pages sont séparées par domaines fonctionnels, tandis que les fichiers de `services` centralisent les appels API. Les contextes React partagent l’état du panier, de l’utilisateur et de la langue. Les fichiers de traduction de `src/i18n` contiennent les langues disponibles.

Dans le backend, `server.js` charge la configuration d’environnement, vérifie la présence des paramètres indispensables, établit la connexion à MongoDB puis démarre Express. `src/app.js` configure CORS, l’analyse JSON, les fichiers statiques et les routes. Les responsabilités sont ensuite réparties par domaine entre routes et contrôleurs. Le répertoire `seed` fournit un jeu de démonstration et une commande d’initialisation du catalogue.

## 3.6. Vérification du fonctionnement de l’application

La vérification doit porter sur le démarrage des trois composants, leur communication et les parcours fonctionnels principaux. En développement local sans conteneurs, le README prévoit de lancer le backend et le frontend dans deux terminaux distincts après installation des dépendances et configuration des fichiers d’environnement.

En mode Docker Compose local, les commandes et adresses prévues sont les suivantes :

```bash
docker compose up --build
```

La boutique est alors accessible sur `http://localhost:8090`, l’API sur `http://localhost:5001` et l’interface Mongo Express sur `http://localhost:8091`. La route racine de l’API (`/`) renvoie un objet JSON indiquant que l’API est en cours d’exécution. La vérification opérationnelle comprend également le contrôle des journaux backend, de la connexion MongoDB et de l’état des conteneurs.

Les parcours à vérifier sur l’interface sont les suivants :

1. Afficher la page d’accueil et le catalogue, ouvrir une fiche produit et vérifier le chargement des images.
2. Créer un compte avec une adresse électronique accessible, recevoir le code de vérification et terminer l’inscription.
3. Se connecter et vérifier le parcours de code de connexion, puis l’accès aux pages protégées du compte.
4. Ajouter un produit au panier, renseigner les informations de livraison et créer une commande avec chacun des modes de paiement proposés.
5. Contrôler l’apparition de la commande dans l’espace client et dans l’administration, puis modifier son statut.
6. Se connecter à l’administration, vérifier les fonctions de gestion des produits, utilisateurs et commandes, puis contrôler les statistiques et les paramètres de vitrine.
7. Vérifier les courriels associés à la vérification, à la connexion et aux événements de commande, ainsi que l’inscription à la newsletter.

Le dépôt contient un test unitaire backend lancé par `npm test`, et le workflow GitHub Actions exécute ce script. Il exécute également le lint du frontend (`npm run lint`) et une analyse de sécurité Trivy. Ces contrôles automatisés ne remplacent pas une validation manuelle des parcours complets, des courriels ou du comportement dans un environnement de production. Le présent chapitre décrit les contrôles à réaliser ; il ne constitue pas, à lui seul, un procès-verbal attestant qu’ils ont été exécutés sur une instance donnée.

## 3.7. Identification des exigences nécessaires à sa conteneurisation

La conteneurisation doit fournir les conditions nécessaires à l’exécution cohérente du frontend, du backend et de la base de données.

**Prérequis logiciels et réseau :** Docker Engine et le plugin Docker Compose doivent être installés sur la machine hôte. Les conteneurs doivent pouvoir communiquer sur un réseau Compose. En mode local, les ports hôtes 8090, 5001 et 8091 doivent être disponibles. En production, le frontend doit être raccordé au réseau du proxy inverse prévu par `compose.prod.yml`, et le backend doit rester accessible sur son réseau interne.

**Configuration :** le backend exige une URL MongoDB et un secret JWT. Les fonctionnalités d’envoi de courriels requièrent aussi les paramètres SMTP correspondants. L’adresse frontend utilisée dans les courriels doit correspondre à l’URL réellement publiée. La configuration de production dépend également des identifiants de la base et du nom de réseau externe du proxy. Le fichier d’environnement local n’est pas un artefact à publier avec les images ; il doit être créé et protégé sur l’environnement cible.

**Persistance :** MongoDB utilise un volume Docker nommé pour `/data/db`, et les images téléversées utilisent un volume séparé monté sur `/app/uploads`. Ces volumes doivent être sauvegardés selon les besoins de conservation des données. La suppression ou le remplacement d’un conteneur ne doit pas entraîner la suppression involontaire des volumes.

**Construction :** le frontend est compilé en fichiers statiques avec Vite, puis servi par Nginx. `VITE_API_BASE_URL` est une variable de compilation ; une valeur incorrecte produit une interface qui peut s’afficher, mais dont les appels API ne visent pas le bon serveur. Le backend doit disposer du répertoire d’uploads avec des permissions compatibles avec son exécution sous un utilisateur non privilégié. Le backend et le frontend sont configurés pour exécuter leur processus applicatif sans privilèges root dans leurs images finales.

**Dépendances externes :** l’envoi d’e-mails suppose une connectivité sortante vers le serveur SMTP configuré. La production suppose également la disponibilité du réseau de proxy inverse déclaré externe dans Compose. Dans le workflow CI actuel, le job de publication a besoin d’un accès Tailscale au registre Harbor ainsi que des variables et secrets GitHub associés au registre. Ces accès constituent des prérequis de la chaîne de livraison, pas des dépendances de l’exécution locale de la boutique.

## 3.8. Préparation de l’application à son déploiement

La préparation au déploiement consiste à fournir la configuration de l’environnement, construire les images, organiser les volumes et réseaux, puis démarrer les services dans l’ordre requis. Le dépôt fournit deux définitions Compose ayant des finalités différentes.

Le fichier `compose.yml` est destiné au développement ou à une démonstration locale. Il construit les images depuis les répertoires `frontend` et `backend`, démarre MongoDB 7 et Mongo Express, publie les ports de développement et monte les volumes `mongo_data` et `uploads_data`. Mongo Express facilite l’inspection de la base, mais ne fait pas partie du fichier de production.

Le fichier `compose.prod.yml` décrit les services frontend, backend et MongoDB pour un environnement de production. Il suppose l’existence d’un réseau Docker externe lié au proxy Caddy. Le backend n’y publie pas directement un port sur l’hôte : il expose le port 5000 au réseau Docker. Le frontend est compilé avec l’adresse API de production actuellement inscrite comme argument de build dans ce fichier. Les variables de base MongoDB et le nom du réseau externe sont requis au lancement. Les données MongoDB et les médias téléversés restent dans des volumes nommés.

Le workflow `.github/workflows/ci.yml` est déclenché sur les branches `main` et `develop`, sur les demandes de fusion vers `main`, et manuellement. Il exécute le lint du frontend, les tests unitaires backend et une analyse Trivy ciblant les vulnérabilités de sévérité élevée ou critique. Lorsque ces jobs réussissent sur un événement autre qu’une demande de fusion, le workflow se connecte à Harbor via Tailscale, construit les images frontend et backend, les étiquette avec le SHA court du commit et les pousse dans le registre configuré.

Le périmètre de ce workflow doit être décrit avec précision : le fichier actuel automatise les contrôles et la construction/publication des images vers Harbor. Il ne contient pas d’étape qui déploie automatiquement ces images sur le serveur ou qui exécute `compose.prod.yml` à distance. Le démarrage ou la mise à jour des services de production reste une opération distincte, réalisée sur l’environnement cible selon la procédure d’exploitation du projet.

Avant une mise en service, il faut donc vérifier que les variables d’environnement de production sont présentes, que les secrets ne sont pas versionnés, que le réseau du proxy existe, que les ports et noms de domaine correspondent à la configuration réelle, et que les volumes persistants sont prévus. Il faut ensuite démarrer les services, contrôler leur état et leurs journaux, vérifier la disponibilité de la route API, puis effectuer les parcours client et administrateur décrits à la section 3.6. Les sauvegardes de MongoDB et des médias doivent également être intégrées à l’exploitation régulière.

## Conclusion du chapitre

L’application étudiée est issue d’un socle MERN de gestion CRUD, transformé en une boutique en ligne dotée d’un espace d’administration et de fonctions commerciales. Son architecture distingue le frontend React, l’API Express et la base MongoDB, avec stockage persistant des données et des médias. Les fichiers Docker et Compose permettent de préparer les environnements local et de production, tandis que GitHub Actions vérifie le code et publie les images dans Harbor. La préparation opérationnelle exige enfin une configuration correcte des secrets, de l’URL de l’API, des volumes, des réseaux et du proxy, suivie d’une validation effective des parcours sur l’environnement cible.
