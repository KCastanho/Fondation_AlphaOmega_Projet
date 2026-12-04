# Grand Forum de l’Éducation 2027 — Prototype DC Playoffs (V10 mobile-first)

Site statique, sans dépendance, reprenant la V8 avec une mise en page mobile-first et le module d’accessibilité fourni. Les technologies et ressources sont séparées.

La refonte V10 (lot A et thème sombre) ajoute des design tokens, une feuille de styles réécrite, des images optimisées, un thème sombre et un guide de style vivant. Le détail des modifications est dans `CHANGEMENTS-V10.md`.

## Démarrage

1. Décompresser l’archive en conservant l’arborescence.
2. Ouvrir `index.html` dans un navigateur récent (Chrome, Firefox, Safari ou Edge).

Pour le développement, il est recommandé de servir le dossier via HTTP local (par exemple avec l’extension Live Server de VS Code, ou Python 3) :

```bash
cd grand-forum-education-2027-mobile-first
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:8000`. Aucun `npm install` n’est nécessaire. Arrêter le serveur avec Ctrl+C.

## Arborescence

```text
grand-forum-education-2027-mobile-first/
├── index.html             # Structure et contenu
├── styleguide.html        # Guide de style vivant (tokens, composants, rôles clair / sombre), noindex
├── mentions-legales.html  # Mentions légales et confidentialité (champs « [À compléter] » à renseigner)
├── css/
│   ├── tokens.css         # Design tokens : primitives, rôles de couleur, thème sombre, typo, espacements
│   ├── style.css          # Styles mobile-first (n'utilise que les tokens)
│   └── accessibilite.css  # Module d'accessibilité (inchangé)
├── js/
│   ├── theme.js           # Thème clair / sombre (préférence système, choix mémorisé)
│   ├── script.js          # Interactions, validation, téléchargements
│   └── accessibilite.js   # Module d'accessibilité (inchangé)
├── assets/
│   └── images/            # AVIF, WebP et JPEG en deux largeurs, logo 300 px, favicon.svg
│       └── originaux/     # Photographies et logo d'origine (Brandbook)
├── tools/
│   ├── optimiser-images.py  # Génère les variantes d'images (Pillow ≥ 11.3), à lancer une fois
│   └── verifier-site.py     # Vérifications automatiques (Playwright)
├── MODULE-ACCESSIBILITE.md
├── MODIFICATIONS-HTML.diff
├── CHANGEMENTS-V10.md
└── README.md
```

## Fonctionnalités

- Programme illustratif : filtres, favoris et parcours personnalisé par profil et créneau.
- Étudiants et citoyens : date de naissance obligatoire et champs désactivés tant que la majorité n'est pas vérifiée à la date de saisie.
- Parents : nombre d’enfants accompagnants ; groupes : nombre de participants (responsable inclus).
- Réservation de démonstration, billet texte téléchargeable, invitation duo et fichier calendrier `.ics`.
- Consentement aux rappels facultatif et décoché par défaut ; aperçu de confirmation immédiate puis rappels du 29 septembre (J-14), 6 octobre (J-7), 12 octobre 2027 (J-1). Retrait du consentement simulé.
- Mur des Questions : votes locaux, proposition de question simulée.
- Feedback : questionnaire de démonstration, accessible en mode test avant le 14 octobre 2027.
- Navigation au clavier, focus visible, menu mobile et formulaires responsives.
- Favoris Google : bouton dans le pied de page (accueil et mentions légales), bouton dans l’écran de confirmation de réservation (mis en avant quand les rappels par e-mail sont refusés) et lien discret à côté des horaires. Ils ouvrent la page Google des sources favorites (`google.com/preferences/favorites?q=alphaomegafondation.com`).
- Thème sombre : suit la préférence du système ; le bouton de l’en-tête force clair ou sombre (choix mémorisé, clé `gfe27-theme`). Le contraste renforcé du module impose le thème clair.

## Limites de la démonstration

Ce projet ne contient ni serveur applicatif, ni base de données centralisée, ni service de messagerie. Aucun e-mail n’est envoyé, aucune place officielle n’est réservée, et les contributions et avis ne sont pas transmis. Les favoris et votes utilisent le stockage local du navigateur si disponible. Les autres données saisies ne sont pas conservées par le prototype. Les liens vers les sites officiels et le partage natif peuvent nécessiter Internet ou un contexte HTTPS/localhost.

Pour la production : ajouter un backend sécurisé, une billetterie, une base de données, la validation serveur de la majorité, une gestion durable du consentement et des désinscriptions, un service de messagerie avec planification des rappels et une modération des questions. Les contenus et horaires 2027, les droits sur les images et la conformité RGAA devront être validés. Les polices propriétaires de la charte ne sont pas fournies ; les alternatives du prototype sont conservées.

## Mobile-first et module d’accessibilité

La disposition de base est adaptée aux mobiles, avec des media queries `min-width` à 480, 768, 1024 et 1200 px. Le menu mobile, les boutons et les formulaires sont adaptés au tactile. Les fenêtres d’inscription et de feedback ont un en-tête fixe et un contenu défilant.

Le bouton flottant en bas à droite ouvre les outils de lecture vocale, lecture au clic, contraste, espacement, soulignement et réduction des animations. Le réglage interne de taille du texte a été supprimé des fichiers du module. Le zoom natif du navigateur reste disponible (jusqu’à 200 % et au-delà selon le navigateur). Les anciennes préférences de taille sont ignorées ; les autres réglages sont conservés. La synthèse vocale dépend des voix et du navigateur de l’utilisateur.

Les flèches décoratives, le groupe de filtres, la description du champ de question, les attributs autocomplete et les liens externes ont été contrôlés ; certains attributs étaient déjà présents. Le fichier `MODIFICATIONS-HTML.diff` contient les modifications exactes du HTML.

Tests Chromium : affichage 320, 375, 390, 480, 768, 1024, 1200 et 1440 px sans débordement horizontal au réglage standard ; ouverture et fermeture du menu et du panneau, réglages d’affichage et réinitialisation, blocage mineurs, réservation parent avec deux enfants, consentement et aperçu J-7, calendrier, profil groupe, votes, question et feedback. Aucune erreur JavaScript pendant ces tests. L’environnement bloquant les navigations locales, le test navigateur a chargé les contenus des fichiers séparés directement ; tous les chemins relatifs ont aussi été vérifiés. La sortie audio n’a pas été vérifiée. Le module ne constitue pas un audit de conformité RGAA.

## Vérifications V10 — zoom navigateur

La balise viewport autorise le zoom natif sans maximum imposé. Le CSS n’applique plus de zoom interne. Les panneaux, formulaires, titres et menus se réorganisent selon la largeur et la hauteur disponibles.

Tests Chromium sur les fenêtres 1440×900, 1152×720, 960×600, 720×450, 640×400, 512×384 et 320×480 : aucun débordement horizontal, y compris avec contraste renforcé et espacement du texte activés. À 720×450 (surface CSS équivalente à une fenêtre 1440×900 à 200 %), le menu, le panneau et la réservation parent avec deux enfants et consentement ont été testés sans erreur JavaScript. Le zoom natif du navigateur n’a pas pu être piloté directement en raison du blocage des navigations locales dans l’environnement de test ; vérifier aussi à 200 % dans Brave. Les tests chargent les fichiers sources séparés en mémoire.

## Outils de développement (`tools/`)

Ces scripts ne sont pas des dépendances du site ; ils s’exécutent depuis la racine du dossier.

```bash
# Images (une seule fois ; Pillow ≥ 11.3 pour l’AVIF)
python3 -m pip install "pillow>=11.3"
python3 tools/optimiser-images.py

# Vérifications automatiques
python3 -m pip install playwright && python3 -m playwright install chromium
python3 tools/verifier-site.py
```

`verifier-site.py` contrôle `index.html`, `styleguide.html` et `mentions-legales.html` en thème clair et sombre à 320, 375, 768 et 1 280 px. Il vérifie l’absence de débordement horizontal et d’erreur de console, les contrastes (4,5:1, ou 3:1 pour les grands textes), les cibles de 24 px minimum, la hiérarchie des titres, les libellés et les identifiants. Il joue ensuite les parcours principaux (menu, cartes de profil, groupe de 6, contrôle de majorité, filtres, favoris, vote, question, avis), le contraste renforcé avec un zoom équivalent à 200 %, l’usage du panneau d’accessibilité au clavier et les scénarios du thème sombre. Il se termine avec le code 0 si tout passe.
