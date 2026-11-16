# Kiri KITA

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

## Catalogue de demonstration et ajout de produits en lot

`backend/seed/products.json` contient 11 articles de demonstration. Leurs images, des illustrations generees, sont dans `backend/seed/images`. Ce sont des exemples a remplacer par les vrais articles et leurs photos.

1. Mettre les photos (JPG, PNG ou WebP) dans `backend/seed/images`.
2. Modifier `backend/seed/products.json` : nom, description, prix en yens, categorie, stock et noms des fichiers images.
3. Lancer `cd backend && npm run seed`. Les produits deja presents (meme nom) sont ignores.

Categories possibles : `figurines`, `wigs`, `postcards`, `purses`, `charms`, `other`.
Cette commande se lance sur la machine qui fait tourner le backend sans Docker. Avec Docker, ajouter les photos depuis l'admin.

## Fonctionnement

- Langues : japonais, chinois simplifie, anglais et francais. Prix en yens.
- Clients : inscription avec code par mail, connexion avec double authentification, panier, avis, commandes.
- Livraison : nom du destinataire, telephone, code postal, prefecture, ville, adresse.
- Paiement : a la livraison, konbini ou virement. Il n'y a pas de passerelle de paiement : les instructions de paiement sont envoyees manuellement.
- Mails automatiques : verification, bienvenue, code de connexion, confirmation de commande, changement de statut, alerte admin.
- Admin : routes protegees, photos de produits, statistiques et graphes.
