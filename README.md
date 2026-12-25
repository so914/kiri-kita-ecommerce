# Kiri Kita

Kiri Kita est une boutique en ligne de produits créatifs, accompagnée d’un espace d’administration. Le dépôt contient une application React/Vite, une API Express et une base MongoDB.

## Fonctionnalités

- Boutique publique avec catalogue, pages produit, prix promotionnels, panier et pages légales.
- Comptes clients avec inscription et vérification par email, connexion avec code à usage unique, commandes personnelles et avis produits.
- Création de commandes avec coordonnées de livraison et choix entre paiement simulé et paiement à la livraison. Le paiement simulé ne débite aucun compte et ne fait appel à aucun prestataire.
- Inscription à la newsletter avec enregistrement du consentement.
- Administration protégée pour les utilisateurs, produits, commandes, statistiques et contenu de la page d’accueil.
- Rôles `admin`, `agent` et `client`, contrôlés côté API. Les agents gèrent le suivi des commandes; les administrateurs disposent des fonctions de gestion supplémentaires.
- Interface multilingue en français, anglais, japonais et chinois simplifié. Les prix de la boutique sont en XAF.

## Prérequis

- Node.js et npm
- MongoDB (local ou Atlas), ou Docker Compose
- Identifiants SMTP Gmail pour l’envoi des codes et notifications par email

## Configuration

Copiez `backend/.env.example` vers `backend/.env`, puis renseignez au minimum `MONGODB_URL` et `JWT_SECRET`. Pour envoyer des emails, renseignez aussi `MAIL_USER` et `MAIL_PASS` (mot de passe d’application Gmail). `ADMIN_EMAIL` désigne le compte administrateur initial et peut être configuré séparément de l’adresse d’envoi.

Variables backend disponibles :

| Variable | Usage | Valeur par défaut |
| --- | --- | --- |
| `PORT` | Port HTTP de l’API | `5001` |
| `MONGODB_URL` | URI de connexion MongoDB | — |
| `JWT_SECRET` | Secret des jetons d’accès | — |
| `MAIL_USER`, `MAIL_PASS` | Compte SMTP Gmail | — |
| `ADMIN_EMAIL` | Adresse de l’administrateur initial | `MAIL_USER` |
| `FRONTEND_URL` | Origine des liens envoyés par email | `http://localhost:5173` |
| `SHOP_NAME` | Nom utilisé dans les emails | `Kiri Kita` |
| `ADMIN_LANGUAGE` | Langue des emails admin (`fr`, `en`, `ja`, `zh`) | `fr` |
| `STATS_TIMEZONE` | Fuseau horaire des statistiques | `Asia/Tokyo` |

Le frontend accepte `VITE_API_BASE_URL`, l’URL de l’API; sa valeur par défaut est `http://localhost:5001`.

## Démarrage local

Dans deux terminaux, depuis la racine du dépôt :

```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

La boutique est servie par Vite (habituellement `http://localhost:5173`) et l’API écoute sur `http://localhost:5001`.

## Démarrage avec Docker

```bash
docker compose up --build
```

La boutique est disponible sur `http://localhost:8090`, l’API sur `http://localhost:5001` et Mongo Express sur `http://localhost:8091`. Compose monte les données MongoDB et les fichiers téléversés dans des volumes persistants. Le backend charge `backend/.env`; définissez-y `JWT_SECRET` et les paramètres email nécessaires.

## Premier démarrage

1. Ouvrez la boutique et créez un compte avec l’adresse de `ADMIN_EMAIL`.
2. Confirmez l’adresse avec le code reçu par email, puis connectez-vous. Les connexions demandent également un code envoyé par email.
3. Ouvrez `/admin` pour accéder à l’administration.
4. Ajoutez des produits et leurs images, configurez les promotions et le contenu de la page d’accueil depuis l’administration.

L’inscription publique crée toujours un compte client. Les rôles du personnel sont gérés par un administrateur. Pour la structure du rôle, les permissions et les étapes de migration d’anciens comptes, voir [backend/README.md](backend/README.md#roles-et-autorisations).

## Catalogue de démonstration

`backend/seed/products.json` et `backend/seed/images/` contiennent des exemples de produits et d’images. Pour importer le catalogue :

```bash
cd backend
npm run seed
```

La commande utilise la connexion MongoDB configurée dans `backend/.env` et ignore les produits dont le nom existe déjà. Les catégories proposées sont `figurines`, `wigs`, `postcards`, `purses`, `charms` et `other`.

## Documentation détaillée

- [API, rôles, données et tests backend](backend/README.md)
- [Pages, navigation et configuration frontend](frontend/README.md)
