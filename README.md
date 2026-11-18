# Kiri Kita

Boutique en ligne sobre et professionnelle (figurines, postiches, cartes postales, bourses, porte-bonheur) avec tableau de bord admin.

## Contenu

- `backend` : API Express et MongoDB (Mongoose), authentification par codes email, upload des images, statistiques.
- `frontend` : React, Vite et Tailwind. Boutique sur `/`, tableau de bord sur `/admin`.
- `compose.yml` : lance le frontend, le backend, MongoDB et Mongo Express avec Docker.

## Configuration

Copier `backend/.env.example` en `backend/.env` puis remplir :

- `MONGODB_URL` : adresse de la base MongoDB.
- `JWT_SECRET` : longue chaine aleatoire.
- `MAIL_USER` et `MAIL_PASS` : compte Gmail d'envoi et son mot de passe d'application (16 caracteres, sans espaces).
- `ADMIN_EMAIL` : adresse du compte administrateur.
- `FRONTEND_URL` : adresse du site, utilisee dans les liens des mails.
- `ADMIN_LANGUAGE` : langue des alertes admin (fr, en, ja ou zh).
- `STATS_TIMEZONE` : fuseau des statistiques (Asia/Tokyo par defaut).
- `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET` : identifiants Stripe de test et signature du webhook.
- `MTN_MOMO_SUBSCRIPTION_KEY`, `MTN_MOMO_API_USER` et `MTN_MOMO_API_KEY` : identifiants MTN MoMo Sandbox.
- `MTN_MOMO_BASE_URL` : endpoint MTN sandbox (ne pas utiliser l'endpoint de production).
- `MTN_MOMO_CALLBACK_URL` : URL HTTPS publique facultative vers `/store/payments/momo/callback`; le backend reverifie le statut aupres de MTN avant de valider la commande.

`frontend/.env` contient `VITE_API_BASE_URL` (adresse du backend).

## Lancer sans Docker

```
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Lancer avec Docker

```
docker compose up --build
```

Boutique sur `http://localhost:8090`, API sur `http://localhost:5000`.

## Premier demarrage

1. Ouvrir la boutique et s'inscrire avec l'adresse de `ADMIN_EMAIL`, puis confirmer le code recu par mail.
2. Ouvrir `/admin` : mot de passe, puis code de double authentification recu par mail.
3. Ajouter des produits avec leurs photos dans Products. La categorie se choisit dans une liste.
4. Dans Vitrine, choisir le produit a la une et les quatre produits de la selection, puis ajouter des photos ou videos a la galerie d'inspiration. La galerie accepte jusqu'a 12 fichiers JPG, PNG, WebP, MP4 ou WebM (50 Mo par fichier).

## Catalogue de demonstration et ajout de produits en lot

`backend/seed/products.json` contient 11 articles de demonstration. Leurs images, des illustrations generees, sont dans `backend/seed/images`. Ce sont des exemples a remplacer par les vrais articles et leurs photos.

1. Mettre les photos (JPG, PNG ou WebP) dans `backend/seed/images`.
2. Modifier `backend/seed/products.json` : nom, description, prix en XAF, categorie, stock et noms des fichiers images.
3. Lancer `cd backend && npm run seed`. Les produits deja presents (meme nom) sont ignores.

Categories possibles : `figurines`, `wigs`, `postcards`, `purses`, `charms`, `other`.
Cette commande se lance sur la machine qui fait tourner le backend sans Docker. Avec Docker, ajouter les photos depuis l'admin.

## Paiements de test et devise

La boutique et les nouvelles commandes utilisent le XAF (montants entiers, sans conversion automatique des anciens prix). Mettre a jour les prix des produits dans l'admin avant d'activer les paiements.

- Stripe Checkout est limite au mode test : configurer une cle `sk_test_...`, puis pointer le webhook Stripe vers `POST /store/payments/stripe/webhook` avec les evenements `checkout.session.completed` et `checkout.session.expired`. Une carte de test courante est `4242 4242 4242 4242`.
- MTN MoMo utilise Collection RequestToPay et la verification de statut du sandbox. L'integration envoie le montant en XAF comme demande. La documentation du sandbox public MTN peut ne proposer que l'EUR : il faut un endpoint/compte sandbox qui accepte XAF; sinon le fournisseur rejettera le paiement. La devise n'est pas remplacee silencieusement.
- Les commandes historiques sans devise restent affichees en JPY. Les totaux analytiques ne comptabilisent que les ventes XAF.

## Fonctionnement

- Langues : japonais, chinois simplifie, anglais et francais. Prix en XAF.
- Clients : inscription avec code par mail, connexion avec double authentification, panier, avis, commandes.
- Newsletter : les adresses sont enregistrees en base apres consentement.
- Livraison : nom du destinataire, telephone, code postal, prefecture, ville, adresse.
- Paiement : a la livraison, konbini, virement, Stripe Checkout (test) ou MTN MoMo (sandbox).
- Mails automatiques : verification, bienvenue, code de connexion, confirmation de commande, changement de statut, alerte admin.
- Admin : routes protegees, photos de produits, statistiques et graphes.
