# API backend Kiri Kita

API REST Express 5 et MongoDB/Mongoose utilisée par la boutique et son interface d’administration. Le serveur est démarré par `server.js`; les routes, contrôleurs, modèles et middlewares se trouvent dans `src/`.

Voir aussi la [documentation générale](../README.md) et la [documentation frontend](../frontend/README.md).

## Installation et lancement

```bash
cd backend
npm install
npm run dev
```

Le serveur écoute sur le port `5001` par défaut. Il exige `JWT_SECRET` et `MONGODB_URL`. Sans configuration SMTP, l’API peut démarrer, mais les emails de vérification et de connexion ne seront pas envoyés.

## Variables d’environnement

Copiez `.env.example` en `.env` et configurez :

| Variable | Usage |
| --- | --- |
| `MONGODB_URL` | URI de connexion MongoDB |
| `PORT` | Port HTTP (défaut `5001`) |
| `JWT_SECRET` | Secret de signature des jetons |
| `MAIL_USER`, `MAIL_PASS` | Identifiants Gmail SMTP (mot de passe d’application) |
| `ADMIN_EMAIL` | Adresse du compte admin initial; valeur de repli `MAIL_USER` |
| `FRONTEND_URL` | Base des liens dans les emails |
| `SHOP_NAME` | Nom de boutique dans les emails (défaut `Kiri Kita`) |
| `ADMIN_LANGUAGE` | Langue des emails admin : `fr`, `en`, `ja`, `zh` (défaut `fr`) |
| `STATS_TIMEZONE` | Fuseau des statistiques (défaut `STATS_TIMEZONE=Africa/Brazzaville`) |

Ne commitez pas `.env`. Pour MongoDB Atlas, autorisez l’accès réseau du serveur et encodez dans l’URI les caractères spéciaux du mot de passe.

## Authentification et rôles

Les routes protégées attendent `Authorization: Bearer <jeton>`. L’inscription crée un client; le compte doit confirmer son email. La connexion demande ensuite un code à usage unique envoyé par email. Les jetons d’accès sont valides 7 jours pour les clients et 8 heures pour le personnel.

| Capacité | Admin | Agent | Client |
| --- | --- | --- | --- |
| Gérer utilisateurs et rôles | Oui | — | — |
| Créer, modifier et supprimer produits | Oui | — | — |
| Lire le catalogue d’administration | Oui | Oui | — |
| Lire toutes les commandes | Oui | Oui | — |
| Modifier les commandes | Toutes les modifications | Statut de livraison selon le flux autorisé | — |
| Créer/supprimer une commande depuis l’admin | Oui | — | — |
| Statistiques et réglages de la page d’accueil | Oui | — | — |
| Boutique, compte, commandes personnelles et avis | Oui | Oui | Oui |

Les agents font avancer les commandes de `pending` à `confirmed`, `shipped` puis `delivered`; l’annulation est permise depuis `pending` ou `confirmed`. Les permissions sont imposées par l’API. `ADMIN_EMAIL` (ou `MAIL_USER` en repli) reste administrateur. L’attribution d’un autre rôle au personnel existant peut se faire dans l’interface Utilisateurs; une migration initiale peut aussi être faite en base, par exemple `db.users.updateMany({email: "admin2@example.com"}, {$set: {role: "admin"}})`. N’attribuez jamais un rôle depuis les données d’inscription publique.

## Routes

Toutes les routes sont montées à la racine de l’API. Les routes d’administration exigent un jeton et le rôle indiqué. Les contrôles de fréquence limitent les appels sur les routes publiques et privées.

### Authentification — `/auth`

| Méthode | Chemin | Accès | Description |
| --- | --- | --- | --- |
| POST | `/register` | Public | Inscription client et envoi du code de vérification |
| POST | `/verify-email` | Public | Confirmer l’adresse email |
| POST | `/resend-email-code` | Public | Renvoyer le code email |
| POST | `/login` | Public | Démarrer la connexion et envoyer un code |
| POST | `/verify-login` | Public | Vérifier le code et obtenir un jeton d’accès |
| POST | `/resend-login-code` | Public | Renvoyer le code de connexion |
| GET | `/me` | Connecté | Obtenir le compte courant |

### Boutique — `/store`

| Méthode | Chemin | Accès | Description |
| --- | --- | --- | --- |
| GET | `/products`, `/products/:id` | Public | Catalogue et détail produit |
| GET | `/homepage-settings` | Public | Contenu public de la page d’accueil |
| POST | `/newsletter` | Public | Inscription à la newsletter avec consentement |
| POST | `/products/:id/review` | Connecté | Créer ou mettre à jour son avis |
| DELETE | `/products/:id/review` | Connecté | Supprimer son avis |
| POST | `/orders` | Connecté | Créer une commande client |
| GET | `/orders` | Connecté | Lire ses propres commandes |

### Gestion — `/users`, `/products`, `/orders`, `/stats`

| Méthode | Chemin | Accès | Description |
| --- | --- | --- | --- |
| GET, POST | `/users` | Admin | Lister ou créer des utilisateurs |
| GET, PUT, DELETE | `/users/:id` | Admin | Lire, modifier ou supprimer un utilisateur |
| GET | `/products`, `/products/:id` | Admin, agent | Lire le catalogue |
| POST, PUT, DELETE | `/products`, `/products/:id` | Admin | Gérer les produits et leurs images |
| GET | `/orders`, `/orders/:id` | Admin, agent | Lister ou consulter les commandes |
| PUT | `/orders/:id` | Admin, agent | Modifier une commande (règles agent appliquées) |
| POST, DELETE | `/orders`, `/orders/:id` | Admin | Créer ou supprimer une commande d’administration |
| GET | `/stats` | Admin | Statistiques du tableau de bord |

### Réglages de la page d’accueil — `/storefront-settings`

| Méthode | Chemin | Accès | Description |
| --- | --- | --- | --- |
| GET | `/` | Admin | Lire les réglages d’administration |
| PUT | `/` | Admin | Mettre à jour le contenu de la page d’accueil |
| POST | `/media` | Admin | Ajouter des images/vidéos à la galerie (12 fichiers max.) |
| DELETE | `/media/:id` | Admin | Supprimer un média de la galerie |

Les fichiers téléversés sont servis sous `/uploads`. Les images produit acceptent JPG, PNG et WebP (5 fichiers max., 5 Mo chacun). La galerie accepte ces formats ainsi que MP4 et WebM (12 fichiers max., 50 Mo chacun).

## Données principales

- **Utilisateur** : nom, email unique normalisé, mot de passe haché, vérification email, rôle (`admin`, `agent`, `client`) et données de codes temporaires.
- **Produit** : nom, description, prix, catégorie, stock, disponibilité, images et promotion facultative (réduction de 1 à 99 % avec dates de début et fin). Une promotion est active à partir de son début et jusqu’à sa date de fin exclue. Le serveur recalcule le prix au moment de la commande.
- **Commande** : client, lignes produit avec quantité et prix enregistrés, total, état de traitement, adresse de livraison, méthode de paiement (`COD` ou `Simulated`) et état du paiement (`pending`, `paid`, `failed`). Le mode simulé ne contacte aucun prestataire et ne débite aucun moyen de paiement.
- **Avis** : associé à un utilisateur et à un produit; un utilisateur peut mettre à jour ou supprimer son avis.
- **Newsletter** : adresse et consentement conservés pour les inscriptions.
- **Réglages boutique** : contenu public de la page d’accueil et médias d’inspiration.

Les données historiques de commande sans devise restent prises en charge par l’interface. Les statistiques de ventes sont calculées en XAF.

## Tests

```bash
npm test
```

La suite utilise le runner intégré `node:test`. Elle couvre les règles unitaires, les contrôleurs avec doublures, les routes Express, le flux d’authentification, les emails générés, les téléversements, les promotions et les rôles. Les tests MongoDB réels sont ignorés par défaut. Pour les activer, utilisez une base isolée dont le nom contient `test` :

```bash
MONGODB_TEST_URL=mongodb://127.0.0.1:27017/kirikita_test npm test
```

Les tests email capturent les messages au lieu de les envoyer. La suite n’utilise pas l’URI applicative de `.env`.

## Catalogue de démonstration

`seed/products.json` décrit les exemples et `seed/images/` contient leurs fichiers. Après configuration de `MONGODB_URL` :

```bash
npm run seed
```

Les produits dont le nom est déjà présent sont ignorés. Pour le démarrage avec Docker, voir la [documentation racine](../README.md#démarrage-avec-docker).
