# Changements V10 — lot A et thème sombre

Modifications appliquées au prototype du Grand Forum de l’Éducation 2027 d’après le brief V10, classées par fichier. Les numéros (A1 à A18, D) renvoient aux items du brief.

## Nouveaux fichiers

| Fichier | Contenu | Items |
| --- | --- | --- |
| `css/tokens.css` | Design tokens sur trois niveaux : primitives de la charte (noms historiques conservés pour le module d’accessibilité), rôles de couleur, thème sombre. Typographie fluide `--fs-100` à `--fs-700` (plancher 16 px), espacements en base 4, grille, rayons, ombres, durées, `--target-min: 44px`, couches. | A1, D |
| `js/theme.js` | Thème clair / sombre. Il suit par défaut la préférence du système. Le bouton force clair ou sombre et le choix est mémorisé (`localStorage`, clé `gfe27-theme`). Le bouton est masqué en contraste renforcé. | D |
| `styleguide.html` | Guide de style vivant : couleurs avec contrastes calculés, typographie, espacements et grille, boutons, formulaires, cartes, FAQ, règles d’accessibilité et de performance, rôles clair / sombre. Page en `noindex`. | A3 |
| `assets/images/*-{largeur}.{avif,webp,jpg}` | Deux largeurs par photo et par format. | A4 |
| `assets/images/logo-alphaomega-300.png` | Logo réduit et quantifié (4 Ko au lieu de 14 Ko). | A4 |
| `assets/images/favicon.svg` | Favicon « GF ». | A4 |
| `assets/images/originaux/` | Photographies et logo d’origine (l’ancien `logo-alphaomega.png` de la racine des images est supprimé : il n’est plus utilisé). | A4 |
| `tools/optimiser-images.py` | Génération des images (Pillow). Contrairement à l’annexe E, le logo est rangé dans `originaux/` et lu depuis ce dossier, pour que le script reste rejouable. | A4 |
| `tools/verifier-site.py` | Vérifications automatiques du § 6 (Playwright). | § 6 |

## `css/style.css` (réécrit)

- Feuille d’origine de 1 488 lignes, avec surcharges successives et 39 lignes en `!important`, remplacée par une feuille de 516 lignes en 9 sections. Elle n’utilise que les tokens et les rôles de couleur. Il reste 3 lignes avec `!important` (`[hidden]`, mouvement réduit, impression) et une seule couleur en dur (`#fff`, contraste renforcé). (A2)
- Cartes de profil : 1, 2 puis 3 colonnes, couleur propre à chaque carte, seule la bordure change au survol. (A7)
- Pastilles cochées avec « ✓ », bordures de champs à 5,3:1, lien du logo de 44 px de haut minimum. (A17)
- Styles d’impression. (A18)
- Bouton de thème et adaptation sous 380 px. (D)
- Bloc « zoom natif » et correctifs du panneau d’accessibilité conservés depuis la version précédente. Les règles `a11y-zoomed` de la référence ont été retirées, car le module n’a plus de réglage de taille du texte.
- Correctif : dans le bloc « zoom natif », la règle `.wrap > * { min-width: 0 }` réduisait le bouton menu à 31 px de large. Elle est passée en `:where()` et le bouton fait de nouveau 44 px.
- Liens « Site officiel de la Fondation AlphaOmega » et « Revoir l’édition 2026 » : hauteur minimale de 44 px (25 px auparavant).

## `index.html`

- `<head>` : titre et description, Open Graph, Twitter, favicon, données structurées `Event`, `color-scheme`, script de thème sans flash, `tokens.css` chargé avant `style.css`. (A5, D)
- En-tête : entrée « Édition 2026 », bouton de thème, logo 300 × 86. (A6, D)
- Hero : images en `<picture>` (AVIF, WebP, JPEG), image principale en `fetchpriority="high"`. Bandeau : « Maison de la Radio, Paris 16ᵉ ». (A4, A12)
- Publics : titre « Venez avec vos questions. », 6 cartes (ajout d’Enseignant, « Association ou structure » avec `data-profile="Groupe"` conservé). (A7, A8)
- Programme : `<noscript>`. (A15)
- Mon parcours et inscription : profil Enseignant, option « Association ou structure (groupe) », aide liée à l’e-mail, champ facultatif « Structure ou organisation ». (A9, A10)
- Édition 2026 : 341 participants, 158 organisations, 48 interventions, 17 tables rondes. (A11)
- Infos pratiques : lieu complet, accès, horaires, arrivée, tarif. FAQ : trois questions ajoutées. (A12, A13)
- Pied de page : mention d’accessibilité, plan du site, logo en `lazy`. (A14)
- Typographie : espaces insécables avant « ? ! : » dans le texte visible, « … », « 2ᵉ édition ». (A16)

## `js/script.js`

- `profileTopics` : sujets ajoutés pour Enseignant et Autre (le clic sur la carte Enseignant ne plante plus). (A9)
- Chaînes affichées : espaces insécables. Les 14 remplacements prévus ont été faits, ainsi que les « : » des messages et du billet et le texte de partage. (A16)
- Boutons générés du parcours : classe `u-mt-12` au lieu de styles en ligne. (A18)

## `README.md`

Arborescence mise à jour, thème sombre, outils de développement.

## Fichiers non modifiés

`css/accessibilite.css` et `js/accessibilite.js`.

## Après le lot A : mentions légales et confidentialité

Les pages légales étaient hors périmètre du brief V10. Cette page a été ajoutée ensuite, à la demande de l’équipe.

- `mentions-legales.html` (nouveau) : éditeur (équipe étudiante), directeur ou directrice de la publication, hébergement (GitHub Pages), propriété intellectuelle, données personnelles et confidentialité, accessibilité. La politique de confidentialité est intégrée à la page : aucune donnée collectée, quatre clés de stockage local détaillées, journaux de l’hébergeur, synthèse vocale, liens externes, droits et CNIL.
- **À compléter avant mise en ligne** : l’établissement, les membres de l’équipe, le directeur ou la directrice de la publication et l’adresse de contact (repères « [À compléter : …] »).
- `index.html` : lien « Mentions légales et confidentialité » dans le plan du site du pied de page ; espaces insécables à l’intérieur des guillemets.
- `css/style.css` : styles de la page de contenu (rôles et tokens uniquement, liens isolés à 44 px). `css/tokens.css` : `--font-mono`.
- `tools/verifier-site.py` : la page est incluse dans les contrôles.

## Après le lot A : bouton Favoris Google et clavier du panneau d’accessibilité

- `index.html` (section Édition 2026) : bouton « Ajouter la fondation à mes favoris Google ». Il ouvre `https://www.google.com/preferences/favorites?q=alphaomegafondation.com`, où le lecteur coche la fondation pour voir ses actualités en priorité dans « À la une » et Discover (compte Google nécessaire). Le modèle est celui du Journal du Geek. L’icône est une étoile du site, pas le logo de Google.
- `css/style.css` : composant `.google-favorite` (rôles et tokens uniquement).
- `mentions-legales.html` : le choix fait sur la page Google est enregistré par Google, pas par le site.
- `js/accessibilite.js` (**exception à la règle du brief** qui interdisait de modifier le module, à la demande de l’équipe) :
  - Entrée coche et décoche les cases du panneau. Avant, seule Espace fonctionnait.
  - Tab et Maj+Tab bouclent dans le panneau ouvert. Avant, Tab sortait du panneau après « Réinitialiser les réglages ».
  - `css/accessibilite.css` n’a pas été modifié.
- `tools/verifier-site.py` : contrôle du lien Favoris et du panneau au clavier.

### Emplacement du bouton Favoris Google (révision)

- Le bouton est retiré de la section Édition 2026, où il venait en troisième position, dans une section consacrée à l’édition passée.
- Il est maintenant dans l’écran de confirmation de réservation, bloc « Restez informé ! ». Quand les rappels par e-mail ne sont pas acceptés, le texte le présente comme une autre façon de suivre les annonces (`js/script.js`, `renderMailSchedule`).
- Un lien discret est ajouté à côté de « Horaires : À confirmer » dans les Infos pratiques.
- Un bouton toujours visible est ajouté dans le pied de page de l’accueil et des mentions légales, sous « Revoir l’édition 2026 ».
- Le site n’a pas de mesure d’audience : l’efficacité de ces emplacements n’est pas mesurée.

