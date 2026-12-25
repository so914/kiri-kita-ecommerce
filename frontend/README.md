# Frontend Kiri Kita

Application React 19 et Vite qui regroupe la boutique publique et le tableau de bord d’administration. La navigation est gérée par React Router; les pages utilisent des services dédiés pour appeler l’API Express.

Voir la [documentation du projet](../README.md) et la [documentation de l’API](../backend/README.md).

## Installation et lancement

```bash
cd frontend
npm install
npm run dev
```

Vite affiche l’adresse locale dans le terminal (port `5173` habituellement). Le backend et MongoDB doivent également être démarrés pour charger le catalogue, les comptes et les commandes.

## Configuration

Créez `frontend/.env` si l’API n’est pas à l’adresse locale par défaut :

```env
VITE_API_BASE_URL=http://localhost:5001
```

Les variables préfixées `VITE_` sont intégrées au bundle côté navigateur; n’y placez aucun secret. Pour Docker, `compose.prod.yml` définit l’URL de l’API au moment de la construction de l’image frontend.

## Boutique

La boutique est accessible à la racine (`/`) et comprend :

- Accueil, catalogue, recherche/filtrage et pages détaillées des produits (`/`, `/article/:id`).
- Panier (`/panier`) et commande (`/commande`), cette dernière exige une connexion.
- Inscription, vérification email, connexion et vérification du code de connexion (`/inscription`, `/verification-email`, `/connexion`, `/verification-connexion`).
- Historique personnel des commandes (`/commandes`) et avis sur les produits pour les utilisateurs connectés.
- Mentions légales et politique de confidentialité (`/mentions-legales`, `/politique-de-confidentialite`).
- Contenu de page d’accueil administrable, newsletter et prix XAF avec promotions applicables.

La boutique propose les langues français, anglais, japonais et chinois simplifié. Le panier et la session utilisateur sont partagés dans l’expérience boutique. La validation finale d’une commande est effectuée par le backend.

## Administration

L’espace `/admin` est protégé par l’authentification. Il propose des écrans adaptés au rôle du compte :

- **Admin** : tableau de bord avec statistiques, gestion des utilisateurs et rôles, du catalogue et des promotions, des commandes, ainsi que du contenu et des médias de la page d’accueil.
- **Agent** : consultation des produits et gestion du suivi des commandes selon le flux de statuts autorisé.
- **Client** : pas d’accès à l’administration; ses opérations boutique restent disponibles.

Les contrôles d’accès réels sont appliqués par l’API, même si certains écrans ou actions ne sont pas affichés dans l’interface.

## Organisation du code

```text
src/
├── components/       # Composants partagés, boutique, navigation et tableau de bord
├── context/          # Session, panier et langue
├── i18n/             # Traductions boutique et interface d’administration
├── pages/
│   ├── shop/         # Accueil, catalogue, compte, panier, paiement et pages légales
│   ├── users/        # Gestion des utilisateurs
│   ├── products/     # Gestion des produits
│   └── orders/       # Gestion des commandes
├── services/         # Appels HTTP : API, boutique, utilisateurs, produits, commandes, statistiques
├── App.jsx           # Routes boutique et entrée admin
└── AdminApp.jsx      # Navigation et vues d’administration
```

## Scripts

```bash
npm run dev      # serveur de développement Vite
npm run build    # bundle de production dans dist/
npm run preview  # prévisualisation locale du bundle
npm run lint     # analyse Oxlint
```

## Dépannage

- **Catalogue ou compte indisponible** : vérifiez que l’API répond et que `VITE_API_BASE_URL` correspond à son adresse.
- **Échec de connexion ou de commande** : vérifiez la connexion backend/MongoDB; le backend doit aussi avoir `JWT_SECRET` configuré.
- **Code email non reçu** : vérifiez `MAIL_USER` et `MAIL_PASS` sur le backend ainsi que la boîte de courrier indésirable.
- **Images absentes** : vérifiez que l’API sert `/uploads` et que le volume de téléversements persiste en environnement Docker.
- **Listes d’administration vides** : vérifiez le rôle du compte connecté et les données dans la base MongoDB.
