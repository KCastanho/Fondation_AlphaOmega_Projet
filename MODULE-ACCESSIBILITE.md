# Module d’accessibilité – Grand Forum de l’Éducation 2027

Ce module ajoute un bouton flottant ♿ en bas à droite du site. Il ouvre un panneau « Accessibilité » qui propose :

- **Lecture à voix haute** de tout le site, en français. On peut mettre en pause, reprendre, arrêter et régler la vitesse. Le bloc en cours de lecture est entouré en jaune et la page défile avec la lecture.
- **Cliquer pour écouter** : un clic sur n’importe quel texte le lit.
- **contraste renforcé**, **espacement du texte** (dyslexie, WCAG 1.4.12), **soulignement des liens et des boutons**, **désactivation des animations**.
- Les réglages sont mémorisés dans le navigateur du visiteur (`localStorage`, clé `gfe27-a11y`).
- **Clavier** : dans le panneau, Entrée coche ou décoche les cases (comme Espace) ; Tab et Maj+Tab bouclent dans le panneau tant qu’il est ouvert ; Échap le ferme et rend le focus au bouton flottant (correctif de décembre 2026 dans `js/accessibilite.js`).

La lecture utilise la synthèse vocale intégrée au navigateur (Web Speech API). Elle est gratuite et ne demande ni serveur, ni clé API, ni bibliothèque externe. Elle fonctionne avec Chrome, Edge, Safari et Firefox. Si un navigateur ne la prend pas en charge, le panneau l’indique.

## Fichiers

```
accessibilite/
├── css/accessibilite.css   → styles du bouton, du panneau et des modes d’affichage
└── js/accessibilite.js     → crée le bouton et le panneau, gère les réglages et la lecture
```

## Installation (2 lignes)

1. Copier `css/accessibilite.css` dans `css/` et `js/accessibilite.js` dans `js/`.
2. Dans `index.html` :

```html
<!-- dans <head>, APRÈS style.css -->
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/accessibilite.css">

<!-- avant </body>, à côté de script.js -->
<script src="js/script.js" defer></script>
<script src="js/accessibilite.js" defer></script>
```

C’est tout : le script insère lui-même le bouton et le panneau à la fin de `<body>`. Le fichier `style.css` contient les adaptations responsive nécessaires. Toutes les classes et tous les id sont préfixés `a11y`, ce qui évite les conflits.

## Correctifs HTML recommandés (petits, optionnels mais conseillés)

Ces correctifs ne sont pas nécessaires au fonctionnement du panneau. Ils corrigent ce que les lecteurs d’écran (NVDA, VoiceOver) lisent mal.

| Où | Avant | Après | Pourquoi |
|---|---|---|---|
| Toutes les flèches | `<span class="arrow">↗</span>` | `<span class="arrow" aria-hidden="true">↗</span>` | Sinon le lecteur d’écran dit « flèche haut droite » |
| Bouton du formulaire d’inscription | `…de démonstration ↗</button>` | `…de démonstration <span aria-hidden="true">↗</span></button>` | Même raison |
| Icône de succès | `<span class="success-icon">✓</span>` | `<span class="success-icon" aria-hidden="true">✓</span>` | Icône décorative |
| Filtres du programme | `<div class="filters" id="filters" aria-label="Filtrer les thèmes">` | ajouter `role="group"` | Un `aria-label` sur une `div` est ignoré sans rôle |
| Champ question | `<textarea id="questionText" …>` | ajouter `aria-describedby="charCount"` | Le compteur de caractères est annoncé |
| Prénom / e-mail | `autocomplete="off"` | `autocomplete="given-name"` / `autocomplete="email"` | WCAG 1.3.5 (finalité des champs) |
| Liens `target="_blank"` | `Revoir l’édition 2026 ↗</a>` | `Revoir l’édition 2026 <span aria-hidden="true">↗</span><span class="a11y-sr"> (s’ouvre dans un nouvel onglet)</span></a>` | Prévenir de l’ouverture d’un nouvel onglet (s’applique aux 4 liens externes) |

La classe `.a11y-sr` (texte lu par le lecteur d’écran mais invisible à l’écran) est déjà définie dans `accessibilite.css`. Le même fichier rend aussi visible le contour de focus clavier sur les sections violettes (`.final-cta`, `.planner-copy`).

## Personnalisation rapide

- **Couleurs** : le violet `#5219ad` et le contour jaune `#ffbf00` se trouvent en haut de `accessibilite.css`.
- **Ce qui est lu** : la constante `BLOCKS` dans `accessibilite.js` liste les sélecteurs CSS lus, dans l’ordre de la page. La constante `SKIP` liste ce qui ne doit jamais être lu.
- **Langue** : `u.lang = 'fr-FR'` dans `accessibilite.js`. Le script choisit automatiquement une voix française installée.
- **Position du bouton** : `.a11y-fab { right / bottom }`.

## Zoom natif

Le réglage de taille du texte du panneau a été retiré en V10. Utiliser le zoom du navigateur (sur Mac : ⌘ + + / ⌘ + −, ⌘ + 0 pour réinitialiser). Aucun zoom CSS ni blocage du zoom natif.
