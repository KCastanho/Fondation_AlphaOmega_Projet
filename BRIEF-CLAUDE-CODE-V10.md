# Brief Claude Code — Grand Forum de l’Éducation 2027 : refonte V10 (lot A + thème sombre)

## 1. Contexte

Site statique d’une page (HTML, CSS, JavaScript, sans dépendance ni build), prototype mobile-first du Grand Forum de l’Éducation 2027 pour la Fondation AlphaOmega. Un audit (site 2026, données d’audience 2026, benchmark) a abouti à une liste de modifications. Le client a validé **le lot A (A1 à A18)** et demande en plus **un thème sombre (D)**.

Toutes ces modifications ont déjà été réalisées et testées dans une version de référence. Ce brief en donne la spécification, les critères d’acceptation et, en annexe, le code de référence exact.

**Certaines modifications ont peut-être déjà été appliquées au projet.** Ton travail : les vérifier, compléter ce qui manque, sans rien casser.

## 2. Règles de travail

1. **Commence par un état des lieux, sans rien modifier.** Pour chaque item A1 à A18 et D, indique : `fait`, `partiel` ou `à faire`, avec la preuve (fichier, ligne). Présente ce tableau, puis enchaîne.
2. **Ne réécris jamais `index.html` d’un seul bloc.** Applique les items un par un, en conservant les contenus et réglages déjà présents. Les extraits de ce brief sont la cible ; s’ils diffèrent du projet sur un point non couvert par l’item, garde la version du projet.
3. **Ne modifie pas** `css/accessibilite.css` ni `js/accessibilite.js` (module d’accessibilité fourni). Le module redéfinit les variables `--purple`, `--teal`, `--ink`, `--cream`, `--blue`, `--lilac`, `--light`, `--border` en mode « contraste renforcé » : ces noms doivent continuer d’exister.
4. **Aucune dépendance** ajoutée au site. Un script utilitaire Python est fourni pour les images (annexe E), à lancer une fois.
5. Si le projet est un dépôt git : un commit par lot (voir l’ordre au § 3), message en français, sans pousser.
6. Textes en français, avec espaces insécables avant « ? ! : » (espace fine insécable U+202F avant « ? » et « ! », insécable U+00A0 avant « : »).
7. À la fin, lance les vérifications du § 6 et rends un compte rendu court : items faits, écarts, points à trancher.

## 3. Ordre d’exécution

| Lot | Items | Pourquoi cet ordre |
| --- | --- | --- |
| 1. Fondations CSS | A1, A2, D (partie CSS) | Le thème sombre repose sur les rôles de couleur de `tokens.css` |
| 2. Images | A4 | Le HTML des lots suivants référence les nouveaux fichiers |
| 3. HTML et contenus | A5 à A16, D (partie HTML) | Item par item |
| 4. JavaScript | A9, A16, A18, D (`theme.js`) | |
| 5. Guide de style | A3 | Dépend de tout le reste |
| 6. Documentation et vérifications | README, § 6 | |

## 4. Items du lot A

### A1. Design tokens — `css/tokens.css` (nouveau)

- Créer `css/tokens.css` = **annexe A**, à l’identique. Le charger dans `<head>` **avant** `style.css` (l’ordre final : `tokens.css`, `style.css`, `accessibilite.css`).
- Trois niveaux : primitives de la charte (noms historiques conservés) → rôles de couleur (`--surface-*`, `--text-*`, `--action-*`, `--border-*`, `--focus-*`, `--aud-*`) → thème sombre (redéfinit uniquement les rôles).
- Échelle typographique fluide `--fs-100` à `--fs-700` (plancher 16 px), espacements base 4 (`--space-1` à `--space-9`), grille (`--container-max` 1 260 px, `--gutter` 16 → 48 px), rayons, ombres, durées, `--target-min: 44px`, couches `--z-*`.
- Points de rupture inchangés : 480 · 768 · 1024 · 1200 px.

**Acceptation** : toutes les valeurs de `style.css` viennent de `tokens.css` ; aucune couleur en dur dans `style.css` sauf `#fff` dans la règle `html.a11y-contrast body .planner-copy .small`.

### A2. Feuille de styles réécrite — `css/style.css`

- Si `style.css` est encore la version d’origine (environ 1 476 lignes, surcharges successives « V1 », « V2 », « V5 », nombreux `!important`), **la remplacer par l’annexe B**. Sinon, comparer avec l’annexe B et reporter les différences voulues (organisation, rôles de couleur, règles des items ci-dessous) sans perdre les ajouts propres au projet.
- Organisation : 1. Base · 2. Mise en page · 3. Composants · 4. Sections · 5. Fenêtres modales · 6. Utilitaires · 7. Responsive (min-width) · 8. Compatibilité module d’accessibilité · 9. Préférences (mouvement réduit, impression).
- `!important` uniquement dans `[hidden]`, `prefers-reduced-motion` et `@media print`.
- Rendu visuel identique à l’existant en thème clair (mêmes couleurs, tailles, grilles).

**Acceptation** : `grep -c '!important' css/style.css` = 3 lignes concernées ; aucun débordement horizontal à 320, 375, 768, 1 280 px.

### A3. Guide de style vivant — `styleguide.html` (nouveau)

- Créer `styleguide.html` = **annexe D** : couleurs (primitives avec contraste calculé), typographie, espacements et grille, boutons et puces avec leurs états, formulaires (standard, erreur, désactivé), cartes, FAQ, règles d’accessibilité et de performance, rôles de couleur clair / sombre, bouton de thème.
- `<meta name="robots" content="noindex">`. Les tableaux sont dans des zones `.sg-scroll` (défilement horizontal, `role="region"`, `tabindex="0"`) pour ne pas déborder à 320 px.

### A4. Images optimisées

1. Lancer `python3 tools/optimiser-images.py` (**annexe E**, à créer dans `tools/`) depuis la racine du site. Il range les originaux dans `assets/images/originaux/` et produit, pour chaque photo, AVIF + WebP + JPEG en deux largeurs, plus `logo-alphaomega-300.png` (quantifié, environ 4 Ko).
2. Remplacer chaque `<img>` de photo par un `<picture>` (sources AVIF puis WebP, `srcset` en `w`, `sizes`), avec `width` et `height` déclarés :
   - image principale du hero : `fetchpriority="high"`, **pas** de `loading="lazy"` ;
   - autres images hors écran : `loading="lazy" decoding="async"`.
3. Logo (en-tête et pied de page) : `assets/images/logo-alphaomega-300.png`, `width="300" height="86"` ; celui du pied de page en `loading="lazy"`.
4. Favicon : créer `assets/images/favicon.svg` :

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#5219ad"/><text x="32" y="43" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="28" fill="#fff5de">GF</text></svg>
```

Hero, cible :

```html
      <div class="hero-photos">
        <picture class="main">
          <source type="image/avif" srcset="assets/images/eleve-en-classe-400.avif 400w, assets/images/eleve-en-classe-578.avif 578w" sizes="(min-width: 1024px) 300px, (min-width: 768px) 210px, 60vw">
          <source type="image/webp" srcset="assets/images/eleve-en-classe-400.webp 400w, assets/images/eleve-en-classe-578.webp 578w" sizes="(min-width: 1024px) 300px, (min-width: 768px) 210px, 60vw">
          <img src="assets/images/eleve-en-classe-578.jpg" width="578" height="740" alt="Une élève attentive en classe" fetchpriority="high">
        </picture>
        <div class="side">
          <picture>
            <source type="image/avif" srcset="assets/images/eleves-en-classe-400.avif 400w, assets/images/eleves-en-classe-759.avif 759w" sizes="(min-width: 1024px) 200px, 40vw">
            <source type="image/webp" srcset="assets/images/eleves-en-classe-400.webp 400w, assets/images/eleves-en-classe-759.webp 759w" sizes="(min-width: 1024px) 200px, 40vw">
            <img src="assets/images/eleves-en-classe-400.jpg" width="400" height="632" alt="Des élèves dans une salle de classe">
          </picture>
          <picture>
            <source type="image/avif" srcset="assets/images/lecture-320.avif 320w, assets/images/lecture-502.avif 502w" sizes="(min-width: 1024px) 200px, 40vw">
            <source type="image/webp" srcset="assets/images/lecture-320.webp 320w, assets/images/lecture-502.webp 502w" sizes="(min-width: 1024px) 200px, 40vw">
            <img src="assets/images/lecture-320.jpg" width="320" height="433" alt="Une jeune personne lisant un document">
          </picture>
        </div>
        <span class="photo-note">L’avenir des jeunes nous concerne tous.</span>
      </div>
```

Section « Mon parcours », image des carnets :

```html
      <picture>
        <source type="image/avif" srcset="assets/images/carnets-et-crayons-400.avif 400w, assets/images/carnets-et-crayons-660.avif 660w" sizes="(min-width: 1024px) 420px, 90vw">
        <source type="image/webp" srcset="assets/images/carnets-et-crayons-400.webp 400w, assets/images/carnets-et-crayons-660.webp 660w" sizes="(min-width: 1024px) 420px, 90vw">
        <img class="notebook-image" src="assets/images/carnets-et-crayons-660.jpg" width="660" height="470" alt="Carnets et crayons sur un bureau" loading="lazy" decoding="async">
      </picture>
```

**Acceptation** : poids des images affichées sur l’accueil < 60 Ko en Chrome ; l’image principale n’est pas en lazy ; aucune image sans `width`/`height`.

### A5. Référencement et partage

`<head>` cible (titre, description, Open Graph, Twitter, favicon, données structurées `Event`, `color-scheme`, script de thème — voir D) :

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Grand Forum de l’Éducation 2027 — 13 octobre, Maison de la Radio, Paris</title>
  <meta name="description" content="Le 13 octobre 2027 à la Maison de la Radio, à Paris : une journée gratuite pour débattre de l’avenir des jeunes. Parents, enseignants, associations, étudiants, citoyens : réservez votre place.">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#5219ad">
  <script>
    /* Applique le thème mémorisé avant l'affichage (évite un flash clair). */
    (function () { try { var t = localStorage.getItem('gfe27-theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {} })();
  </script>
  <!-- À activer sur le domaine définitif : <link rel="canonical" href="https://forum2027.alphaomegafondation.com/"> -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="Grand Forum de l’Éducation">
  <meta property="og:title" content="Grand Forum de l’Éducation 2027 — On a tous été élèves.">
  <meta property="og:description" content="Mercredi 13 octobre 2027, Maison de la Radio, Paris. Gratuit, sur inscription.">
  <meta property="og:image" content="assets/images/eleve-en-classe-578.jpg">
  <meta property="og:image:alt" content="Une élève attentive en classe">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/accessibilite.css">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": "Grand Forum de l’Éducation 2027",
    "description": "Une journée gratuite pour écouter, comprendre et agir ensemble sur l’avenir des jeunes.",
    "startDate": "2027-10-13",
    "endDate": "2027-10-13",
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
    "eventStatus": "https://schema.org/EventScheduled",
    "isAccessibleForFree": true,
    "inLanguage": "fr",
    "location": {
      "@type": "Place",
      "name": "Maison de la Radio et de la Musique",
      "address": { "@type": "PostalAddress", "streetAddress": "116 avenue du Président Kennedy", "postalCode": "75016", "addressLocality": "Paris", "addressCountry": "FR" }
    },
    "organizer": { "@type": "Organization", "name": "Fondation AlphaOmega", "url": "https://www.alphaomegafondation.com/" },
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "EUR", "availability": "https://schema.org/InStock" }
  }
  </script>
</head>
```

Le `<link rel="canonical">` reste en commentaire tant que le domaine définitif n’est pas connu.

### A6. Menu : entrée « Édition 2026 »

Ajouter `<a href="#replays">Édition 2026</a>` en dernière entrée de `#navlinks` (5 entrées : Programme, Mon parcours, Vos questions, Infos pratiques, Édition 2026). L’en-tête complet, avec le bouton de thème (D), en cible :

```html
<header class="nav">
  <div class="wrap nav-inner">
    <a class="brand" href="#accueil" aria-label="Grand Forum de l’Éducation, accueil">
      <img src="assets/images/logo-alphaomega-300.png" width="300" height="86" alt="Fondation AlphaOmega">
      <span class="brand-name">Grand Forum<br>de l’Éducation</span>
    </a>
    <nav class="nav-links" id="navlinks" aria-label="Navigation principale">
      <a href="#programme">Programme</a>
      <a href="#parcours">Mon parcours</a>
      <a href="#questions">Vos questions</a>
      <a href="#infos">Infos pratiques</a>
      <a href="#replays">Édition 2026</a>
    </nav>
    <button class="theme-toggle" id="themeToggle" type="button" aria-pressed="false" aria-label="Thème sombre">
      <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
      <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>
    </button>
    <button class="btn" type="button" data-register>Je m’inscris <span class="arrow" aria-hidden="true">↗</span></button>
    <button class="menu" id="menu" type="button" aria-controls="navlinks" aria-expanded="false" aria-label="Ouvrir le menu">☰</button>
  </div>
</header>
```

### A7. Cartes de profil : 6 publics

- Ajouter « 03 · Enseignant ou professionnel de l’éducation » (`data-profile="Enseignant"`).
- « Groupe » devient « Association ou structure » (le libellé change, **`data-profile="Groupe"` reste** : la logique JS en dépend).
- Ordre : Parent, Étudiant, Enseignant, Association ou structure, Citoyen, Journaliste ; numérotation 01 à 06 ; « Nous sommes » pour la carte association.
- Grille : 1 colonne, 2 dès 480 px, 3 dès 1 024 px. Au survol, seule la bordure change (pas de déplacement). Couleurs par carte via `--aud-1-bg/fg` à `--aud-6-bg/fg`.
- Sous 480 px, cartes plus compactes (`padding: var(--space-4)`, `gap: var(--space-2)`).

### A8. Titre de la section publics

Le H2 devient « Venez avec vos questions. » (il répétait le titre de l’appel final). Paragraphe d’introduction cité dans l’extrait ci-dessous. Section complète, cible :

```html
<section class="section" id="publics" aria-labelledby="publics-title">
  <div class="wrap">
    <div class="intro-grid">
      <div class="section-title">
        <span class="eyebrow u-purple">L’éducation nous concerne tous</span>
        <h2 id="publics-title">Venez avec vos questions.</h2>
      </div>
      <p>Parents, étudiants, enseignants, associations, journalistes ou citoyens : choisissez votre profil, nous vous proposons les débats qui vous concernent. Pas besoin d’être expert pour prendre part au débat.</p>
    </div>
    <div class="audiences">
      <button class="audience" type="button" data-profile="Parent"><span class="num">01 / JE SUIS</span><span class="audience-title">Parent</span><span class="audience-desc">Quel avenir pour mon enfant ? Orientation, confiance, numérique et réussite éducative.</span><span class="arrow" aria-hidden="true">↗</span></button>
      <button class="audience" type="button" data-profile="Étudiant"><span class="num">02 / JE SUIS</span><span class="audience-title">Étudiant</span><span class="audience-desc">Et si on parlait de notre avenir avec nous ? Orientation, IA et compétences de demain.</span><span class="arrow" aria-hidden="true">↗</span></button>
      <button class="audience" type="button" data-profile="Enseignant"><span class="num">03 / JE SUIS</span><span class="audience-title">Enseignant ou professionnel de l’éducation</span><span class="audience-desc">Des solutions concrètes, des retours de terrain et des échanges entre pairs.</span><span class="arrow" aria-hidden="true">↗</span></button>
      <button class="audience" type="button" data-profile="Groupe"><span class="num">04 / NOUS SOMMES</span><span class="audience-title">Association ou structure</span><span class="audience-desc">Venez en équipe : association, établissement, fondation, entreprise ou collectif.</span><span class="arrow" aria-hidden="true">↗</span></button>
      <button class="audience" type="button" data-profile="Citoyen"><span class="num">05 / JE SUIS</span><span class="audience-title">Citoyen</span><span class="audience-desc">Quelle société voulons-nous transmettre aux prochaines générations ?</span><span class="arrow" aria-hidden="true">↗</span></button>
      <button class="audience" type="button" data-profile="Journaliste"><span class="num">06 / JE SUIS</span><span class="audience-title">Journaliste</span><span class="audience-desc">Des questions de société, des experts et des pistes pour vos sujets sur l’éducation.</span><span class="arrow" aria-hidden="true">↗</span></button>
    </div>
  </div>
</section>
```

### A9. Listes de profils et sujets préremplis

- `#profile` (parcours) et `#regProfile` (inscription) : ajouter `Enseignant` ; l’option Groupe devient `<option value="Groupe">Association ou structure (groupe)</option>`.

```html
          <select id="profile" required>
            <option value="" disabled selected>Choisir mon profil</option>
            <option>Étudiant</option>
            <option>Parent</option>
            <option>Enseignant</option>
            <option value="Groupe">Association ou structure (groupe)</option>
            <option>Journaliste</option>
            <option>Citoyen</option>
            <option>Autre</option>
          </select>
```

```html
        <select id="regProfile">
          <option>Citoyen</option>
          <option>Étudiant</option>
          <option>Parent</option>
          <option>Enseignant</option>
          <option value="Groupe">Association ou structure (groupe)</option>
          <option>Journaliste</option>
          <option>Autre</option>
        </select>
```

- `js/script.js`, objet `profileTopics` : ajouter `'Enseignant': ['IA', 'Santé mentale', 'Décrochage']` et `'Autre': ['Orientation', 'Égalité des chances']` (sans eux, un clic sur la carte Enseignant plante).

### A10. Inscription : aide e-mail et champ « Structure »

Après le prénom : aide liée à l’e-mail, puis champ facultatif « Structure ou organisation » (`autocomplete="organization"`, aide liée par `aria-describedby`). Aucune logique JS nécessaire.

```html
        <div class="field">
          <label class="field-label" for="email">Adresse e-mail</label>
          <input id="email" type="email" autocomplete="email" required placeholder="camille@example.com" aria-describedby="emailHelp">
          <p class="small" id="emailHelp">Votre billet et, si vous l’acceptez, vos rappels seront envoyés à cette adresse.</p>
        </div>
        <div class="field">
          <label class="field-label" for="organization">Structure ou organisation (facultatif)</label>
          <input id="organization" autocomplete="organization" placeholder="Association, établissement, entreprise…" aria-describedby="organizationHelp">
          <p class="small" id="organizationHelp">Nous aide à préparer l’accueil. Laissez vide si vous venez à titre personnel.</p>
        </div>
```

### A11. Bloc « Édition 2026 » : chiffres réels

341 participants le 15 octobre 2026 au Cnam, 158 organisations représentées, 48 interventions, 17 tables rondes. Section cible :

```html
<section class="section replay" id="replays" aria-labelledby="replay-title">
  <div class="wrap replay-grid">
    <div class="section-title">
      <span class="eyebrow">Retour sur 2026</span>
      <h2 id="replay-title">Une journée qui fait réfléchir.</h2>
      <p>Retrouvez les échanges de la première édition : 48 interventions, 17 tables rondes et des regards croisés sur l’éducation et le décrochage scolaire à l’heure de l’IA.</p>
      <div class="hero-actions">
        <a class="btn" href="https://www.youtube.com/@fondationalphaomega5404" rel="noopener" target="_blank">Voir les vidéos 2026 <span aria-hidden="true">↗</span><span class="a11y-sr"> (s’ouvre dans un nouvel onglet)</span></a>
        <a class="btn secondary" href="https://www.alphaomegafondation.com/actualites/succes-du-1er-grand-forum-de-leducation-2026" rel="noopener" target="_blank">Lire le bilan 2026<span class="a11y-sr"> (s’ouvre dans un nouvel onglet)</span></a>
      </div>
    </div>
    <div class="replay-feature">
      <span class="tag">Édition 2026 · en chiffres</span>
      <div class="replay-number">341</div>
      <h3>participants le 15 octobre 2026 au Cnam.</h3>
      <div class="replay-stats">
        <p><strong>158</strong> organisations représentées</p>
        <p><strong>48</strong> interventions</p>
        <p><strong>17</strong> tables rondes</p>
      </div>
    </div>
  </div>
</section>
```

### A12. Infos pratiques complètes

Dans le bloc « Infos pratiques » : lieu complet, accès, horaires, conseil d’arrivée, tarif. Dans le bandeau du hero (`.meta`), « Où ? » devient « Maison de la Radio, Paris 16ᵉ ».

```html
      <div class="details">
        <div class="detail"><strong>Date</strong><span>Mercredi 13 octobre 2027</span></div>
        <div class="detail"><strong>Lieu</strong><span>Maison de la Radio et de la Musique<br>116 avenue du Président Kennedy, 75016 Paris</span></div>
        <div class="detail"><strong>Accès</strong><span>RER C Avenue du Président Kennedy · Métro 6 Passy, 9 Ranelagh, 10 Javel-André Citroën · Bus 22, 52, 62, 70, 72</span></div>
        <div class="detail"><strong>Horaires</strong><span>À confirmer par l’organisateur</span></div>
        <div class="detail"><strong>Arrivée</strong><span>En 2026, l’accueil a connu un pic entre 8 h 30 et 9 h 15. Arrivez en avance ou rejoignez-nous l’après-midi.</span></div>
        <div class="detail"><strong>Tarif</strong><span>Gratuit, sur inscription</span></div>
      </div>
```

### A13. FAQ : trois questions ajoutées

À insérer après « Dois-je participer à toute la journée ? », sous la forme `<details><summary>…</summary><p>…</p></details>` comme les autres :

```html
        <details><summary>Je ne peux plus venir, que faire ?</summary><p>Libérez votre place depuis votre e-mail de confirmation : elle pourra être proposée à une autre personne. En 2026, plus de la moitié des inscrits ne sont pas venus.</p></details>
        <details><summary>Je viens avec mon association ou mon établissement.</summary><p>Choisissez le profil « Association ou structure » et indiquez le nombre total de participants. Une seule personne réserve pour le groupe.</p></details>
        <details><summary>Puis-je venir avec un grand sac ?</summary><p>Le lieu n’accepte pas les valises ni les sacs plus grands qu’un format A3. Prévoyez un contrôle de sécurité à l’entrée.</p></details>
```

### A14. Pied de page : plan du site et mention d’accessibilité

Ajouter la mention « Accessibilité : non conforme (audit RGAA à réaliser). » et une `<nav class="footer-nav" aria-label="Plan du site">` reprenant les 5 ancres du menu, le bouton « Donner mon avis » en dessous. Logo en `loading="lazy"`.

```html
<footer class="footer">
  <div class="wrap footer-inner">
    <img src="assets/images/logo-alphaomega-300.png" width="300" height="86" alt="Fondation AlphaOmega" loading="lazy" decoding="async">
    <div>
      <p>Prototype non officiel réalisé dans le cadre des DC Playoffs B3. Photographies et logo issus du Brandbook fourni. Aucune inscription réelle ni transmission de données.</p>
      <p class="u-mt-12">Accessibilité : non conforme (audit RGAA à réaliser).</p>
      <a class="footer-link" href="https://forum2026.alphaomegafondation.com/" rel="noopener" target="_blank">Revoir l’édition 2026 <span aria-hidden="true">↗</span><span class="a11y-sr"> (s’ouvre dans un nouvel onglet)</span></a>
    </div>
    <nav class="footer-nav" aria-label="Plan du site">
      <ul>
        <li><a href="#programme">Programme</a></li>
        <li><a href="#parcours">Mon parcours</a></li>
        <li><a href="#questions">Vos questions</a></li>
        <li><a href="#infos">Infos pratiques</a></li>
        <li><a href="#replays">Édition 2026</a></li>
      </ul>
      <button class="btn secondary u-mt-12" id="openFeedback" type="button">Donner mon avis sur le forum</button>
    </nav>
  </div>
</footer>
```

### A15. Programme sans JavaScript

Juste après `<div class="program-grid" id="sessions"></div>` :

```html
    <noscript><p class="program-note">Le programme interactif nécessite JavaScript. Les thèmes abordés : IA, orientation, santé mentale, numérique, décrochage et égalité des chances.</p></noscript>
```

### A16. Typographie française

- HTML : dans le texte visible uniquement (pas dans les attributs, scripts ni styles), remplacer l’espace avant « ? » et « ! » par U+202F et avant « : » par U+00A0. Écrire les ordinaux avec le caractère « ᵉ » (U+1D49) : « 2ᵉ édition », « Paris 16ᵉ ». Ne jamais utiliser `<sup>` dans `.eyebrow` (en flex, il casse l’alignement). Remplacer les « ... » par « … » (« Je suis… », « Je peux venir… »).
- `js/script.js` : même traitement dans les **chaînes affichées** (titres de sessions, questions, toasts, messages). Attention : ne pas toucher l’opérateur ternaire ` ? ` du code. Motifs sûrs : `" ?'"` → `" ?'"`, `" !'"` → `" !'"`, `"' ! Votre"` → `"' ! Votre"` (14 remplacements dans la version de référence).

### A17. Accessibilité visuelle

Déjà couvert par l’annexe B, à vérifier :
- pastille cochée : coche « ✓ » via `.choice-list input:checked + span::before { content: "✓"; margin-right: .35em; }` (l’état ne repose plus sur la couleur seule) ;
- bordures des FAQ, champs, cases groupées : `var(--border-field)` (5,3:1) et non le filet décoratif `--border` (2,3:1) ;
- `.brand` : `min-height: var(--target-min)` (lien du logo ≥ 44 px de haut, même à 320 px).

### A18. Divers

- `js/script.js` : remplacer les styles en ligne des boutons générés du parcours (`b.style.marginTop = '15px'`, `reg.style.marginTop = '8px'`) par la classe `u-mt-12` (`b.className = 'btn secondary u-mt-12'`, `reg.className = 'btn u-mt-12'`).
- Styles d’impression : déjà dans l’annexe B (`@media print`).

## 5. Item D — Thème sombre

### Principe

- **Par défaut : préférence du système** (`prefers-color-scheme`). Un bouton dans l’en-tête force clair ou sombre ; le choix est mémorisé dans `localStorage` (clé `gfe27-theme`, valeurs `light` | `dark`).
- **Uniquement par les rôles de couleur.** `style.css` n’utilise que les rôles ; le thème sombre redéfinit les rôles dans `tokens.css`, dans deux blocs aux valeurs identiques :
  - `:root[data-theme="dark"]:not(.a11y-contrast)` (choix explicite) ;
  - `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not(.a11y-contrast) { … } }` (préférence système).
- **Le mode « contraste renforcé » du module d’accessibilité impose le thème clair** (d’où `:not(.a11y-contrast)`), et le bouton de thème est alors masqué.
- Pas de flash au chargement : script en ligne dans `<head>`, avant les feuilles de styles, qui applique le choix mémorisé.

### Palette sombre (contrastes vérifiés)

| Rôle | Clair | Sombre | Contraste sombre |
| --- | --- | --- | --- |
| `--surface-page` | #ffffff | #15111c | — |
| `--surface-warm` | #fff5de | #211a2b | — |
| `--surface-raised` | #ffffff | #241e2f | — |
| `--surface-brand` | #5219ad | #33157a | texte #fff5de : 12,7:1 |
| `--text` | #35186d | #efe9f7 | 13,6 à 16,1:1 |
| `--text-muted` | #424237 | #c5bdd1 | ≥ 8,9:1 |
| `--text-brand` | #5219ad | #c7b0ff | ≥ 8,5:1 |
| `--action` / `--on-action` | #5219ad / #fff | #c7b0ff / #1b0f38 | 9,5:1 |
| `--border-field` | #75648c | #9a8cb3 | ≥ 5,2:1 |
| `--focus` | #005e5e | #7fd8d1 | ≥ 9,7:1 |
| `--text-danger` | #991859 | #ff9cc2 | ≥ 8,3:1 |

Valeurs complètes : annexe A. Logo : `filter: var(--logo-filter)` (blanc en sombre) ; à remplacer par la version blanche officielle du Brandbook si elle existe.

### HTML

- Dans `<head>` (voir A5) : `<meta name="color-scheme" content="light dark">`, `<meta name="theme-color" content="#5219ad">` et le script en ligne :

```html
<script>
  /* Applique le thème mémorisé avant l'affichage (évite un flash clair). */
  (function () { try { var t = localStorage.getItem('gfe27-theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {} })();
</script>
```

- Bouton dans l’en-tête, **avant** le bouton « Je m’inscris » (voir l’extrait A6). Bouton à état : libellé fixe `aria-label="Thème sombre"`, état porté par `aria-pressed` ; icônes SVG `aria-hidden="true"` (lune quand inactif, soleil quand actif) ; cible 44 × 44 px.
- Charger `js/theme.js` (**annexe C**) en `defer`, avant `script.js` :

```html
<script src="js/theme.js" defer></script>
<script src="js/script.js" defer></script>
<script src="js/accessibilite.js" defer></script>
```

### CSS

- Composant `.theme-toggle` : annexe B, section « En-tête et navigation ».
- Sous 380 px : la flèche du bouton d’inscription de l’en-tête est masquée et l’espacement réduit, pour tenir sur une ligne à 320 px.
- Les contrôles natifs (listes, dates) suivent le thème via `color-scheme`.

### Acceptation

- Système clair : fond blanc, bouton `aria-pressed="false"` ; clic → fond #15111c, `aria-pressed="true"`, `theme-color` = #15111c ; rechargement → reste sombre.
- Système sombre sans choix enregistré : sombre d’emblée ; clic → clair, mémorisé.
- Contraste renforcé activé dans le module : rendu clair, bouton masqué ; désactivé : thème précédent restauré, bouton visible.
- Aucun texte sous 4,5:1 en sombre, à 320, 375, 768 et 1 280 px ; focus visible sur chaque fond.

## 6. Vérifications finales

1. `node --check js/script.js && node --check js/theme.js`.
2. Servir le site (`python3 -m http.server 8000`) et vérifier, en thème clair **et** sombre, à 320, 375, 768 et 1 280 px :
   - pas de défilement horizontal (`document.documentElement.scrollWidth === clientWidth`) ;
   - aucune erreur dans la console ;
   - aucun texte sous 4,5:1 (3:1 au-delà de 24 px ou 18,66 px gras) ;
   - aucune cible interactive sous 24 × 24 px (44 × 44 visé) ;
   - un seul H1, pas de saut de niveau de titre, aucun champ sans libellé, aucun identifiant dupliqué.
   Si Playwright est disponible, automatise ces contrôles dans `tools/` ; sinon, fais-les dans le navigateur.
3. Parcours à tester : menu mobile (ouverture, Échap) ; carte Enseignant → sujets IA, Santé mentale, Décrochage cochés → parcours ; carte Association → groupe de 6 → réservation → confirmation « pour 6 personnes » ; profil Étudiant avec une date de naissance de mineur → formulaire bloqué, puis majeur → débloqué ; filtres et favoris ; vote ; question ; questionnaire de satisfaction ; module d’accessibilité (contraste renforcé + texte 150 %) sans débordement ; scénarios du thème sombre (§ 5).
4. `styleguide.html` : mêmes contrôles, en clair et en sombre.
5. Mettre à jour `README.md` (arborescence avec `tokens.css`, `theme.js`, `styleguide.html`, `tools/`) et créer `CHANGEMENTS-V10.md` (liste des modifications par fichier).

## 7. Hors périmètre

Ne pas traiter dans ce lot (validés plus tard ou refusés) : libellé unique des boutons d’inscription, case « J’ai 18 ans ou plus » à la place de la date de naissance, participants nominatifs dans les groupes, « Libérer ma place », programme servi en HTML, vue par créneau, section Intervenants, espace presse, pages légales, marquage analytics, bascule post-événement, police de marque.

---

## Annexe A — `css/tokens.css` (complet)

```css
/* =====================================================================
   Grand Forum de l'Éducation 2027 — Design tokens (V10)
   Trois niveaux :
   1. Primitives : valeurs brutes de la charte AlphaOmega.
   2. Rôles : ce que fait la couleur dans l'interface (surface, texte,
      action, bordure, focus). style.css n'utilise QUE ces rôles.
   3. Thème sombre : il redéfinit uniquement les rôles.
   Les primitives gardent leurs noms historiques (--purple, --teal,
   --ink, --cream, --blue, --lilac, --light, --border) : le module
   d'accessibilité les redéfinit en mode « contraste renforcé ».
   Ce mode impose toujours un rendu clair, d'où :not(.a11y-contrast)
   sur les blocs sombres.
   Points de rupture (non variables en CSS) : 480 · 768 · 1024 · 1200 px.
   ===================================================================== */
:root {
  color-scheme: light;

  /* ---------- 1. Primitives : couleurs de la charte ---------- */
  --purple: #5219ad;        /* Violet AlphaOmega — 10:1 sur blanc   */
  --purple-deep: #35186d;   /* Violet profond — 14:1 sur blanc       */
  --ink: #35186d;           /* Texte courant (alias historique)      */
  --night: #271b36;         /* Texte très foncé, toast               */
  --cream: #fff5de;         /* Crème — fond chaleureux               */
  --paper: #fffdf6;         /* Papier — champs sur fond crème        */
  --teal: #005e5e;          /* Sarcelle — 7,6:1 sur blanc, focus     */
  --teal-dark: #003f3f;     /* Sarcelle foncée — survol              */
  --blue: #ebf6ff;          /* Bleu glacier clair                     */
  --lilac: #f0f0ff;         /* Lilas clair                            */
  --glacier: #e7fafe;       /* Glacier (commun avec le site 2026)     */
  --sand: #f7f7e6;          /* Sable clair                            */
  --light: #f3f5f5;         /* Gris de fond                           */
  --bordeaux: #991859;      /* Bordeaux (couleur du site 2026) — 8:1 */
  --plum: #620f54;          /* Prune — 12:1 sur blanc                 */
  --grey-700: #424237;      /* Texte secondaire — 10:1 sur blanc      */
  --grey-600: #595959;      /* Texte désactivé — 7:1 sur blanc        */
  --line-strong: #75648c;   /* Bordure de composant — 5,3:1 (≥ 3:1)   */
  --border: #b4a7c7;        /* Filet décoratif, jamais seul repère    */
  --white: #fff;

  /* ---------- 2. Rôles (thème clair) ---------- */
  /* Surfaces */
  --surface-page: var(--white);
  --surface-warm: var(--cream);       /* hero, en-tête, mur, pied de page   */
  --surface-cool: var(--blue);        /* section « duo »                    */
  --surface-lilac: var(--lilac);      /* section « Édition 2026 »           */
  --surface-muted: var(--light);      /* section programme                  */
  --surface-raised: var(--white);     /* cartes, panneau, billet, modale    */
  --surface-field: var(--white);
  --surface-field-warm: var(--paper);
  --surface-brand: var(--purple);     /* bandeau, parcours, appel final     */
  --surface-deep: var(--purple-deep); /* encart chiffres 2026               */
  --surface-inverse: var(--night);    /* toast                              */
  --surface-disabled: #e5e5e5;
  --surface-disabled-checked: #d2d2d2;
  /* Textes */
  --text: var(--ink);
  --text-muted: var(--grey-700);
  --text-brand: var(--purple);
  --text-brand-strong: var(--purple-deep);
  --text-on-brand: var(--cream);
  --text-on-deep: var(--lilac);
  --text-teal: var(--teal);
  --text-danger: var(--bordeaux);
  --text-inverse: var(--white);
  --text-disabled: var(--grey-600);
  /* Actions */
  --action: var(--purple);
  --action-hover: var(--purple-deep);
  --on-action: var(--white);
  --action-light: var(--cream);         /* bouton clair sur surface de marque */
  --action-light-hover: var(--white);
  --on-action-light: var(--purple);
  --action-teal: var(--teal);
  --action-teal-hover: var(--teal-dark);
  --on-action-teal: var(--white);
  /* Bordures */
  --border-field: var(--line-strong);
  --border-rule: var(--border);
  --border-card: #e1dce5;
  --border-brand-soft: #5219ad26;
  --border-brand-medium: #5219ad40;
  --border-teal-soft: #005e5e40;
  --border-on-deep: #f0f0ff55;
  --border-disabled: #a6a6a6;
  --border-disabled-checked: #888;
  --check-disabled: #777;
  /* Focus */
  --focus: var(--teal);
  --focus-halo: var(--white);
  --focus-on-brand: var(--cream);
  --focus-halo-on-brand: var(--purple-deep);
  /* Divers */
  --backdrop: #271b3699;
  --logo-filter: none;
  /* Cartes de profil : fond / texte */
  --aud-1-bg: var(--cream);   --aud-1-fg: var(--purple);
  --aud-2-bg: var(--blue);    --aud-2-fg: var(--teal);
  --aud-3-bg: var(--lilac);   --aud-3-fg: var(--purple-deep);
  --aud-4-bg: var(--sand);    --aud-4-fg: var(--plum);
  --aud-5-bg: var(--light);   --aud-5-fg: var(--purple-deep);
  --aud-6-bg: var(--glacier); --aud-6-fg: var(--bordeaux);

  /* ---------- Typographie ---------- */
  /* Polices système : zéro requête, rendu immédiat. La police propriétaire
     du Brandbook pourra être auto-hébergée en WOFF2 (font-display: swap). */
  --font-body: system-ui, -apple-system, "Segoe UI", Roboto, Arial, Helvetica, sans-serif;
  --font-display: Impact, "Haettenschweiler", "Arial Narrow Bold", "Arial Narrow", "Roboto Condensed", "Arial Black", sans-serif;
  --fw-regular: 400;
  --fw-bold: 700;
  --fw-black: 800;
  /* Échelle fluide, plancher 16 px pour tout texte (choix d'accessibilité). */
  --fs-100: 1rem;                                          /* 16 : méta, libellés, petits textes */
  --fs-200: 1.0625rem;                                     /* 17 : texte courant confortable    */
  --fs-300: clamp(1.125rem, 1.05rem + .35vw, 1.25rem);     /* 18→20 : chapô                     */
  --fs-400: clamp(1.375rem, 1.2rem + .8vw, 1.75rem);       /* 22→28 : titres h3, cartes         */
  --fs-500: clamp(1.5rem, 1.15rem + 1.6vw, 1.875rem);      /* 24→30 : question du hero          */
  --fs-600: clamp(2rem, 1.1rem + 4vw, 4rem);               /* 32→64 : titres h2                 */
  --fs-700: clamp(2.75rem, 1rem + 9.5vw, 7.75rem);         /* 52→124 : h1 display               */
  --lh-body: 1.55;
  --lh-heading: 1.08;
  --lh-display: .92;
  --tracking-heading: -.03em;

  /* ---------- Espacements (base 4 px) ---------- */
  --space-1: .25rem;  /* 4  */
  --space-2: .5rem;   /* 8  */
  --space-3: .75rem;  /* 12 */
  --space-4: 1rem;    /* 16 */
  --space-5: 1.5rem;  /* 24 */
  --space-6: 2rem;    /* 32 */
  --space-7: 3rem;    /* 48 */
  --space-8: 4rem;    /* 64 */
  --space-9: 6rem;    /* 96 */
  --section-pad: clamp(3rem, 2rem + 4vw, 5.625rem);  /* 48 → 90 */

  /* ---------- Grille ---------- */
  /* 4 colonnes (mobile) · 8 (≥ 768) · 12 (≥ 1024), gouttière fluide. */
  --container-max: 78.75rem;                          /* 1260 px */
  --gutter: clamp(1rem, .4rem + 3vw, 3rem);           /* 16 → 48 */
  --grid-gap: clamp(.75rem, .5rem + 1vw, 1.5rem);

  /* ---------- Formes, élévation, mouvement ---------- */
  --radius-s: 4px;
  --radius-m: 8px;
  --radius-pill: 999px;
  --shadow-1: 0 6px 15px #271b3625;
  --shadow-2: 0 20px 70px #00000044;
  --shadow-ticket: 0 8px 25px #005e5e15;
  --dur-fast: 150ms;
  --dur: 200ms;
  --ease: cubic-bezier(.2, .7, .3, 1);

  /* ---------- Interaction ---------- */
  --target-min: 44px;   /* cible tactile (WCAG 2.5.5 AAA, 2.5.8 AA = 24 px) */
  --focus-width: 3px;
  --focus-offset: 3px;
  --header-h: 64px;

  /* ---------- Couches ---------- */
  --z-nav: 20;
  --z-fab: 95;
  --z-toast: 100;
  --z-skip: 200;
}

@media (min-width: 768px) {
  :root { --header-h: 76px; }
}

/* ---------- 3. Thème sombre ----------
   Deux déclencheurs, mêmes valeurs :
   - choix explicite : <html data-theme="dark"> (bouton de l'en-tête) ;
   - préférence système, tant que l'utilisateur n'a rien choisi.
   Contrastes vérifiés : textes ≥ 7,9:1, bordures de champs ≥ 5,2:1. */
:root[data-theme="dark"]:not(.a11y-contrast) {
  color-scheme: dark;
  --surface-page: #15111c;
  --surface-warm: #211a2b;
  --surface-cool: #10232a;
  --surface-lilac: #1d1934;
  --surface-muted: #1b1922;
  --surface-raised: #241e2f;
  --surface-field: #110e17;
  --surface-field-warm: #1a1424;
  --surface-brand: #33157a;
  --surface-deep: #271052;
  --surface-inverse: #efe9f7;
  --surface-disabled: #2b2733;
  --surface-disabled-checked: #3a3542;
  --text: #efe9f7;
  --text-muted: #c5bdd1;
  --text-brand: #c7b0ff;
  --text-brand-strong: #ddd0ff;
  --text-on-brand: #fff5de;
  --text-on-deep: #ebe7ff;
  --text-teal: #7fd8d1;
  --text-danger: #ff9cc2;
  --text-inverse: #15111c;
  --text-disabled: #a49cae;
  --action: #c7b0ff;
  --action-hover: #e0d4ff;
  --on-action: #1b0f38;
  --action-light: #fff5de;
  --action-light-hover: #ffffff;
  --on-action-light: #33157a;
  --action-teal: #7fd8d1;
  --action-teal-hover: #a6e8e2;
  --on-action-teal: #0b2422;
  --border-field: #9a8cb3;
  --border-rule: #4a4058;
  --border-card: #3a3247;
  --border-brand-soft: #c7b0ff2e;
  --border-brand-medium: #c7b0ff4d;
  --border-teal-soft: #7fd8d14d;
  --border-on-deep: #ebe7ff40;
  --border-disabled: #5d5668;
  --border-disabled-checked: #8a8296;
  --check-disabled: #8a8296;
  --focus: #7fd8d1;
  --focus-halo: #15111c;
  --focus-on-brand: #fff5de;
  --focus-halo-on-brand: #1b0f38;
  --backdrop: #000000b3;
  --logo-filter: brightness(0) invert(94%);
  --shadow-1: 0 6px 15px #00000099;
  --shadow-2: 0 20px 70px #000000cc;
  --shadow-ticket: 0 8px 25px #00000066;
  --aud-1-bg: #2a2036; --aud-1-fg: #d4c2ff;
  --aud-2-bg: #10292f; --aud-2-fg: #7fd8d1;
  --aud-3-bg: #211d3a; --aud-3-fg: #cfc4ff;
  --aud-4-bg: #28231a; --aud-4-fg: #f2b3df;
  --aud-5-bg: #221f2a; --aud-5-fg: #dcd2ea;
  --aud-6-bg: #0f282e; --aud-6-fg: #ff9cc2;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]):not(.a11y-contrast) {
    color-scheme: dark;
    --surface-page: #15111c;
    --surface-warm: #211a2b;
    --surface-cool: #10232a;
    --surface-lilac: #1d1934;
    --surface-muted: #1b1922;
    --surface-raised: #241e2f;
    --surface-field: #110e17;
    --surface-field-warm: #1a1424;
    --surface-brand: #33157a;
    --surface-deep: #271052;
    --surface-inverse: #efe9f7;
    --surface-disabled: #2b2733;
    --surface-disabled-checked: #3a3542;
    --text: #efe9f7;
    --text-muted: #c5bdd1;
    --text-brand: #c7b0ff;
    --text-brand-strong: #ddd0ff;
    --text-on-brand: #fff5de;
    --text-on-deep: #ebe7ff;
    --text-teal: #7fd8d1;
    --text-danger: #ff9cc2;
    --text-inverse: #15111c;
    --text-disabled: #a49cae;
    --action: #c7b0ff;
    --action-hover: #e0d4ff;
    --on-action: #1b0f38;
    --action-light: #fff5de;
    --action-light-hover: #ffffff;
    --on-action-light: #33157a;
    --action-teal: #7fd8d1;
    --action-teal-hover: #a6e8e2;
    --on-action-teal: #0b2422;
    --border-field: #9a8cb3;
    --border-rule: #4a4058;
    --border-card: #3a3247;
    --border-brand-soft: #c7b0ff2e;
    --border-brand-medium: #c7b0ff4d;
    --border-teal-soft: #7fd8d14d;
    --border-on-deep: #ebe7ff40;
    --border-disabled: #5d5668;
    --border-disabled-checked: #8a8296;
    --check-disabled: #8a8296;
    --focus: #7fd8d1;
    --focus-halo: #15111c;
    --focus-on-brand: #fff5de;
    --focus-halo-on-brand: #1b0f38;
    --backdrop: #000000b3;
    --logo-filter: brightness(0) invert(94%);
    --shadow-1: 0 6px 15px #00000099;
    --shadow-2: 0 20px 70px #000000cc;
    --shadow-ticket: 0 8px 25px #00000066;
    --aud-1-bg: #2a2036; --aud-1-fg: #d4c2ff;
    --aud-2-bg: #10292f; --aud-2-fg: #7fd8d1;
    --aud-3-bg: #211d3a; --aud-3-fg: #cfc4ff;
    --aud-4-bg: #28231a; --aud-4-fg: #f2b3df;
    --aud-5-bg: #221f2a; --aud-5-fg: #dcd2ea;
    --aud-6-bg: #0f282e; --aud-6-fg: #ff9cc2;
  }
}
```

## Annexe B — `css/style.css` (complet, référence)

```css
/* =====================================================================
   Grand Forum de l'Éducation 2027 — Feuille de styles V10
   Mobile-first : la base vise 320 px, les media queries min-width
   (480 · 768 · 1024 · 1200) ajoutent des colonnes.
   Ordre : 1. Base · 2. Mise en page · 3. Composants · 4. Sections
           5. Fenêtres modales · 6. États et utilitaires · 7. Responsive
           8. Compatibilité module d'accessibilité · 9. Préférences
   Toutes les valeurs viennent de tokens.css. Les couleurs n'utilisent que
   les rôles (--surface-*, --text-*, --action-*, --border-*, --focus-*) :
   le thème sombre fonctionne sans aucune règle supplémentaire ici.
   ===================================================================== */

/* ---------- 1. Base ---------- */
*, *::before, *::after { box-sizing: border-box; }
html {
  scroll-behavior: smooth;
  scroll-padding-top: calc(var(--header-h) + var(--space-4));
  -webkit-text-size-adjust: 100%;
}
body {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--fs-100);
  line-height: var(--lh-body);
  color: var(--text);
  background: var(--surface-page);
}
img, picture { display: block; max-width: 100%; }
img { width: 100%; height: auto; object-fit: cover; }
h1, h2, h3, p { margin: 0; }
h1, h2, h3 { line-height: var(--lh-heading); letter-spacing: var(--tracking-heading); }
h2 { font-size: var(--fs-600); font-weight: var(--fw-black); overflow-wrap: anywhere; }
h3 { font-size: var(--fs-400); }
p { line-height: 1.6; }
a { color: inherit; text-decoration: none; }
a:hover { text-decoration: underline; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
button, a, input, select, textarea { -webkit-tap-highlight-color: transparent; }
a, button, input, select, textarea, summary { scroll-margin-block: calc(var(--header-h) + var(--space-6)) var(--space-5); }
[hidden] { display: none !important; }

/* Focus : double anneau visible sur tous les fonds (WCAG 2.4.7 / 2.4.11). */
:focus-visible {
  outline: var(--focus-width) solid var(--focus);
  outline-offset: var(--focus-offset);
  box-shadow: 0 0 0 3px var(--focus-halo);
}
.planner :focus-visible, .final-cta :focus-visible, .replay-feature :focus-visible {
  outline-color: var(--focus-on-brand);
  box-shadow: 0 0 0 3px var(--focus-halo-on-brand);
}
.planner-panel :focus-visible { outline-color: var(--focus); box-shadow: 0 0 0 3px var(--focus-halo); }
#main:focus { outline: none; box-shadow: none; }
#plannerResult:focus, #modalTitle:focus, #feedbackTitle:focus, #feedbackSuccess:focus {
  outline: 2px solid var(--text-brand);
  outline-offset: 4px;
  box-shadow: none;
}

/* ---------- 2. Mise en page ---------- */
.wrap { max-width: var(--container-max); margin-inline: auto; padding-inline: var(--gutter); }
.section { padding-block: var(--section-pad); }
.section-title { display: flex; flex-direction: column; gap: var(--space-4); }
.section-head { display: flex; flex-direction: column; align-items: start; gap: var(--space-4); margin-bottom: var(--space-5); }
.section-head p { max-width: 27rem; color: var(--text-muted); }
.hero-grid, .intro-grid, .planner-grid, .wall-grid, .duo-grid, .practical-grid, .replay-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}

/* ---------- 3. Composants ---------- */
/* Surtitre */
.eyebrow {
  display: flex; align-items: center; gap: var(--space-2);
  font-size: var(--fs-100); font-weight: var(--fw-bold);
  text-transform: uppercase; letter-spacing: .06em;
}
.eyebrow::before { content: ""; flex: none; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }

/* Étiquette */
.tag { font-size: var(--fs-100); font-weight: var(--fw-bold); text-transform: uppercase; letter-spacing: .04em; overflow-wrap: anywhere; }

/* Petits textes : jamais sous 16 px */
.small { font-size: var(--fs-100); color: var(--text-muted); overflow-wrap: anywhere; }
.muted { color: var(--text-muted); }

/* Bouton — variantes : primaire (défaut), .secondary, .light
   États : :hover, :active, :focus-visible, :disabled, [aria-pressed] */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--space-3);
  min-height: var(--target-min);
  padding: .8rem 1.3rem;
  border: 1px solid transparent; border-radius: var(--radius-s);
  background: var(--action); color: var(--on-action);
  font-size: var(--fs-100); font-weight: var(--fw-bold); line-height: 1.3; text-align: center;
  overflow-wrap: anywhere;
  transition: transform var(--dur) var(--ease), background-color var(--dur) var(--ease);
}
.btn:hover { background: var(--action-hover); text-decoration: none; transform: translateY(-2px); }
.btn:active { transform: translateY(0); }
.btn.secondary { background: transparent; color: var(--text-brand); border-color: var(--text-brand); }
.btn.secondary:hover { background: var(--surface-warm); color: var(--text-brand); }
.btn.light { background: var(--action-light); color: var(--on-action-light); }
.btn.light:hover { background: var(--action-light-hover); }
.btn:disabled { cursor: not-allowed; transform: none; }
.arrow { font-size: 1.2em; line-height: 1; }

/* Puce de filtre (bouton bascule) */
.chip {
  min-height: var(--target-min); padding: .55rem .85rem;
  border: 1px solid var(--text-brand); border-radius: var(--radius-pill);
  background: var(--surface-raised); color: var(--text-brand);
  font-size: var(--fs-100); font-weight: var(--fw-bold);
}
.chip[aria-pressed="true"] { background: var(--action); color: var(--on-action); border-color: var(--action); }

/* Champs de formulaire — états : défaut, :focus-visible, [aria-invalid], :disabled */
.field { margin-bottom: var(--space-5); }
.field-label { display: block; margin-bottom: var(--space-2); font-size: var(--fs-100); font-weight: var(--fw-bold); overflow-wrap: anywhere; }
.field input, .field select, .field textarea, .question-form textarea {
  width: 100%; min-width: 0; max-width: 100%;
  min-height: 48px; padding: var(--space-3);
  border: 1px solid var(--border-field); border-radius: var(--radius-s);
  background: var(--surface-field); color: var(--text);
  font-size: var(--fs-100); /* 16 px : évite le zoom automatique iOS */
}
.field input[type="date"] { display: block; }
.field input[aria-invalid="true"] { border: 2px solid var(--text-danger); }
.field-error { margin-top: var(--space-2); color: var(--text-danger); font-weight: var(--fw-bold); }
.field .small { margin-top: var(--space-2); }

/* Cases et boutons radio */
.inline-check { display: flex; gap: var(--space-3); align-items: start; margin: var(--space-3) 0; font-size: var(--fs-100); overflow-wrap: anywhere; }
.inline-check input, .rating-choices input { flex: none; width: 20px; height: 20px; margin-top: 3px; accent-color: var(--action); }

/* Groupe de cases en pastilles */
.choice-list { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.choice-list label { position: relative; max-width: 100%; }
.choice-list input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.choice-list span {
  display: inline-flex; align-items: center; min-height: var(--target-min);
  padding: .55rem .8rem; border: 1px solid var(--border-field); border-radius: var(--radius-pill);
  cursor: pointer; overflow-wrap: anywhere;
}
.choice-list input:checked + span { background: var(--action); color: var(--on-action); border-color: var(--action); }
.choice-list input:checked + span::before { content: "✓"; margin-right: .35em; }
.choice-list input:focus-visible { outline: none; box-shadow: none; }
.choice-list input:focus-visible + span { outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset); box-shadow: 0 0 0 3px var(--focus-halo); }

/* Bloc de cases à cocher groupées */
.email-preferences { min-width: 0; margin: 0 0 var(--space-5); padding: var(--space-3); border: 1px solid var(--border-field); border-radius: var(--radius-s); }
.email-preferences legend { padding: 0 var(--space-1); font-weight: var(--fw-bold); }

/* Notes de notation (1 à 5) */
.rating-choices { display: flex; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-3); }
.rating-choices label { display: flex; align-items: center; gap: var(--space-2); min-height: var(--target-min); padding: var(--space-2); border: 1px solid var(--border-field); border-radius: var(--radius-s); }

/* Encadrés */
.party-summary { margin: 0 0 var(--space-2); padding: var(--space-3); border-left: 3px solid var(--text-brand); background: var(--surface-warm); color: var(--text-brand); font-weight: var(--fw-bold); overflow-wrap: anywhere; }
.pause-note { margin-top: var(--space-5); padding: var(--space-4); border-left: 4px solid var(--text-teal); background: var(--surface-cool); color: var(--text-teal); }
.modal-note { margin-bottom: var(--space-5); color: var(--text-muted); }

/* Accordéon (FAQ) */
.faq { display: grid; gap: var(--space-3); }
.faq details { padding: var(--space-3) var(--space-4); border: 1px solid var(--border-field); border-radius: var(--radius-s); }
.faq summary { display: list-item; min-height: var(--target-min); padding-block: var(--space-2); color: var(--text-brand); font-weight: var(--fw-bold); cursor: pointer; }
.faq p { margin-top: var(--space-2); color: var(--text-muted); }

/* Notification éphémère */
.toast {
  position: fixed; left: 50%; bottom: 82px; z-index: var(--z-toast);
  width: max-content; max-width: calc(100% - 32px);
  padding: var(--space-3) var(--space-4); border-radius: var(--radius-s);
  background: var(--surface-inverse); color: var(--text-inverse); box-shadow: var(--shadow-1);
  transform: translateX(-50%); pointer-events: none;
}

/* Lien d'évitement */
.skip {
  position: fixed; left: var(--space-3); top: -150px; z-index: var(--z-skip);
  padding: var(--space-3); border: 2px solid var(--text-brand);
  background: var(--surface-raised); color: var(--text-brand); font-weight: var(--fw-bold);
}
.skip:focus { top: var(--space-3); }

/* ---------- 4. Sections ---------- */
/* Bandeau d'information */
.topline { padding: var(--space-2) var(--space-4); background: var(--surface-brand); color: var(--text-on-brand); text-align: center; }

/* En-tête et navigation */
.nav { position: sticky; top: 0; z-index: var(--z-nav); background: var(--surface-warm); border-bottom: 1px solid var(--border-brand-soft); }
.nav-inner { position: relative; display: flex; align-items: center; gap: var(--space-2); min-height: var(--header-h); }
.brand { display: flex; align-items: center; gap: var(--space-2); min-width: 0; min-height: var(--target-min); margin-right: auto; }
.brand img { width: clamp(82px, 26vw, 115px); object-fit: contain; filter: var(--logo-filter); }
.brand-name { display: none; padding-left: var(--space-3); border-left: 1px solid var(--border-brand-medium); color: var(--text-brand); font-weight: var(--fw-black); line-height: 1.2; }
.nav .btn { min-height: var(--target-min); padding: .55rem .65rem; gap: var(--space-1); white-space: nowrap; }
.menu { display: block; min-width: var(--target-min); min-height: var(--target-min); padding: var(--space-1); border: 0; background: none; color: var(--text-brand); font-size: 26px; }
/* Bascule de thème clair / sombre (bouton à état, aria-pressed) */
.theme-toggle {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: var(--target-min); height: var(--target-min); padding: 0;
  border: 1px solid var(--border-brand-medium); border-radius: var(--radius-pill);
  background: transparent; color: var(--text-brand);
  transition: background-color var(--dur) var(--ease);
}
.theme-toggle:hover { background: var(--border-brand-soft); }
.theme-toggle svg { width: 22px; height: 22px; }
.theme-toggle .icon-sun, .theme-toggle[aria-pressed="true"] .icon-moon { display: none; }
.theme-toggle[aria-pressed="true"] .icon-sun { display: block; }
.nav-links {
  display: none; position: absolute; inset: 100% 0 auto; flex-direction: column; align-items: stretch;
  max-height: 70dvh; overflow-y: auto; padding: var(--space-3) var(--gutter);
  border-bottom: 1px solid var(--border-rule); background: var(--surface-warm);
  color: var(--text-brand); font-weight: var(--fw-bold);
}
.nav-links.open { display: flex; }
.nav-links a { display: flex; align-items: center; min-height: 48px; }
.nav-links a[aria-current="true"] { text-decoration: underline; text-underline-offset: 6px; }
.nav a, .nav button { scroll-margin-block: 0; }

/* Accueil */
.hero { padding: var(--space-5) 0 var(--space-6); background: var(--surface-warm); color: var(--text-brand); }
.hero-copy, .hero-photos { min-width: 0; }
.hero-copy { padding-top: var(--space-2); }
.hero h1 {
  margin: var(--space-5) 0;
  font-family: var(--font-display); font-size: var(--fs-700); font-weight: 900; font-stretch: condensed;
  line-height: var(--lh-display); letter-spacing: .005em;
}
.hero h1 span { display: block; }
.hero-question { margin-bottom: var(--space-3); font-size: var(--fs-500); font-weight: var(--fw-black); line-height: 1.22; }
.hero-copy > p:not(.hero-question) { max-width: 32rem; font-size: var(--fs-300); }
.hero-actions { display: flex; flex-direction: column; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-5); }
.hero-actions .btn { width: 100%; }
.hero-photos {
  position: relative; display: grid; gap: 7px;
  grid-template-columns: minmax(0, 1fr) minmax(0, .65fr);
  height: clamp(235px, 78vw, 370px);
}
.hero-photos picture, .hero-photos img { height: 100%; min-height: 0; }
.hero-photos .side { display: grid; grid-template-rows: 1fr 1fr; gap: 7px; min-width: 0; min-height: 0; }
.hero-photos .side picture:last-child img { object-position: center 25%; }
.photo-note {
  position: absolute; left: 6px; bottom: 10px; max-width: calc(100% - 12px);
  padding: var(--space-3) var(--space-4); background: var(--surface-brand); color: var(--text-on-brand);
  font-weight: var(--fw-bold); box-shadow: var(--shadow-1);
}
.meta { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); margin-top: var(--space-5); padding-top: var(--space-4); border-top: 1px solid var(--border-brand-medium); }
.meta span { display: block; margin-bottom: 2px; }
.meta strong { font-size: var(--fs-200); }

/* Publics */
.intro-grid p { max-width: 34rem; font-size: var(--fs-300); }
.audiences { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); margin-top: var(--space-5); }
.audience {
  display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-2);
  padding: var(--space-4); border: 2px solid transparent; border-radius: var(--radius-s);
  background: var(--aud-1-bg); color: var(--aud-1-fg); text-align: left;
  transition: border-color var(--dur) var(--ease);
}
.audience:hover { border-color: currentColor; }
.audience .num { font-weight: var(--fw-bold); }
.audience-title { font-size: var(--fs-400); font-weight: var(--fw-black); line-height: 1.2; }
.audience-desc { line-height: 1.45; }
.audience .arrow { margin-top: auto; }
.audience:nth-child(2) { background: var(--aud-2-bg); color: var(--aud-2-fg); }
.audience:nth-child(3) { background: var(--aud-3-bg); color: var(--aud-3-fg); }
.audience:nth-child(4) { background: var(--aud-4-bg); color: var(--aud-4-fg); }
.audience:nth-child(5) { background: var(--aud-5-bg); color: var(--aud-5-fg); }
.audience:nth-child(6) { background: var(--aud-6-bg); color: var(--aud-6-fg); }

/* Programme */
.program { background: var(--surface-muted); }
.filters { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-5) 0; }
.program-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }
.session { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-4); border: 1px solid var(--border-card); border-radius: var(--radius-s); background: var(--surface-raised); }
.session-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-2); color: var(--text-brand); }
.session .time { font-weight: var(--fw-bold); }
.session p { color: var(--text-muted); }
.bookmark {
  align-self: start; margin-top: auto; min-height: var(--target-min); padding: var(--space-2) 0;
  border: 0; background: transparent; color: var(--text-brand); font-weight: var(--fw-bold); text-align: left;
}
.program-note { margin-top: var(--space-4); color: var(--text-muted); }
.saved-count { color: var(--text-brand); font-weight: var(--fw-bold); }

/* Mon parcours */
.planner { background: var(--surface-brand); color: var(--text-on-brand); }
.planner-copy { display: grid; gap: var(--space-5); }
.planner-copy p { max-width: 24rem; font-size: var(--fs-300); }
.planner .small { color: var(--text-on-brand); }
.notebook-image { width: 100%; max-height: 130px; margin-top: var(--space-1); }
.planner-panel { min-width: 0; padding: var(--space-4); border-radius: var(--radius-s); background: var(--surface-raised); color: var(--text); }
.planner-panel .small { color: var(--text-muted); }
.planner-panel h3 { margin: var(--space-2) 0 var(--space-5); }
.planner-panel .btn { width: 100%; }
.result { margin-top: var(--space-5); padding-top: var(--space-5); border-top: 1px solid var(--border-rule); }
.result-item { padding: var(--space-3) 0; border-bottom: 1px solid var(--border-rule); }
.result-item small { display: block; color: var(--text-brand); font-size: var(--fs-100); font-weight: var(--fw-bold); }

/* Champs verrouillés tant que la majorité n'est pas vérifiée */
.age-gated { display: grid; gap: var(--space-4); min-width: 0; margin: 0; padding: 0; border: 0; }
.age-gated:disabled { color: var(--text-disabled); }
.age-gated:disabled :is(input:not([type="checkbox"]), select, .btn, .choice-list span) {
  background: var(--surface-disabled); color: var(--text-disabled); border-color: var(--border-disabled); cursor: not-allowed; box-shadow: none; transform: none;
}
.age-gated:disabled .choice-list input:checked + span { background: var(--surface-disabled-checked); border-color: var(--border-disabled-checked); }
.age-gated:disabled input[type="checkbox"] { accent-color: var(--check-disabled); cursor: not-allowed; }
.age-gated:disabled :is(.email-preferences, .small, .field-label, .inline-check, legend) { color: var(--text-disabled); }
.age-gated:disabled label { cursor: not-allowed; }

/* Mur des questions */
.wall { background: var(--surface-warm); color: var(--text-brand); }
.wall-copy { display: grid; gap: var(--space-4); }
.wall-copy p { max-width: 27rem; font-size: var(--fs-300); }
.wall .small { color: var(--text-brand); }
.question-form { display: grid; gap: var(--space-3); margin-top: var(--space-2); }
.question-form textarea { min-height: 112px; padding: var(--space-4); background: var(--surface-field-warm); resize: vertical; }
.questions { display: grid; gap: var(--space-3); }
.question { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--border-brand-soft); border-radius: var(--radius-s); background: var(--surface-field-warm); }
.question > div { min-width: 0; }
.question .tag { display: block; margin-bottom: var(--space-2); color: var(--text-brand); }
.question p { font-size: var(--fs-200); font-weight: var(--fw-bold); line-height: 1.3; overflow-wrap: anywhere; }
.vote {
  display: flex; flex-direction: column; align-items: center; flex: none;
  min-width: 64px; min-height: var(--target-min); padding: var(--space-2) var(--space-1);
  border: 1px solid var(--text-brand); border-radius: var(--radius-s);
  background: transparent; color: var(--text-brand); font-weight: var(--fw-bold);
}
.vote[aria-pressed="true"] { background: var(--action); color: var(--on-action); border-color: var(--action); }
.vote span { font-size: 1.3rem; line-height: 1.1; }

/* Venir à deux */
.duo { background: var(--surface-cool); color: var(--text-teal); }
.duo-copy { display: grid; gap: var(--space-4); }
.duo-copy p { max-width: 32rem; font-size: var(--fs-300); }
.duo-copy .btn { background: var(--action-teal); color: var(--on-action-teal); }
.duo-copy .btn:hover { background: var(--action-teal-hover); }
.ticket { position: relative; min-width: 0; padding: var(--space-5); border: 1px solid var(--border-teal-soft); border-radius: var(--radius-s); background: var(--surface-raised); box-shadow: var(--shadow-ticket); }
.ticket-top, .ticket-bottom { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3); }
.ticket-top { align-items: start; }
.ticket-bottom { align-items: center; }
.ticket h3 { margin: var(--space-3) 0; font-size: var(--fs-500); }
.ticket-line { margin: var(--space-5) calc(-1 * var(--space-5)); padding: var(--space-4) var(--space-5) 0; border-top: 2px dashed var(--border-teal-soft); }
.barcode { width: 86px; height: 34px; background: repeating-linear-gradient(90deg, var(--text-teal) 0 2px, transparent 2px 5px, var(--text-teal) 5px 9px, transparent 9px 12px); }

/* Édition 2026 */
.replay { background: var(--surface-lilac); color: var(--text-brand-strong); }
.replay-feature { display: grid; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-s); background: var(--surface-deep); color: var(--text-on-deep); }
.replay-number { font-size: clamp(70px, 12vw, 150px); font-weight: 900; line-height: .95; }
.replay-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); margin-top: var(--space-2); padding-top: var(--space-3); border-top: 1px solid var(--border-on-deep); }
.replay-stats strong { display: block; font-size: var(--fs-400); }

/* Infos pratiques */
.details { display: grid; margin: var(--space-5) 0; }
.detail { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-1); padding: var(--space-4) 0; border-top: 1px solid var(--border-rule); }
.detail strong { color: var(--text-brand); }
.foundation-link { display: inline-block; margin-top: var(--space-4); color: var(--text-brand); text-decoration: underline; }

/* Appel final */
.final-cta { padding-block: var(--space-7); background: var(--surface-brand); color: var(--text-on-brand); }
.final-cta .wrap { display: flex; flex-direction: column; align-items: start; gap: var(--space-5); }
.final-cta h2 { max-width: 47.5rem; }

/* Pied de page */
.footer { padding: var(--space-6) 0 92px; background: var(--surface-warm); color: var(--text-brand); }
.footer-inner { display: grid; gap: var(--space-5); }
.footer img { width: 137px; filter: var(--logo-filter); }
.footer p { max-width: 31rem; }
.footer a { text-decoration: underline; }
.footer-link { display: inline-block; margin-top: var(--space-3); }
.footer-nav ul { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }
.footer-nav a { display: inline-flex; align-items: center; min-height: var(--target-min); }
.footer .btn.secondary { border-color: currentColor; color: inherit; text-decoration: none; }

/* ---------- 5. Fenêtres modales ---------- */
dialog {
  width: calc(100% - 20px); max-width: 560px; max-height: calc(100dvh - 24px);
  margin: auto; padding: 0; overflow: hidden;
  border: 0; border-radius: var(--radius-m); background: var(--surface-raised); color: var(--text); box-shadow: var(--shadow-2);
}
dialog[open] { display: flex; flex-direction: column; }
dialog::backdrop { background: var(--backdrop); }
#feedbackDialog { max-width: min(620px, calc(100% - 24px)); }
dialog h2 { font-size: clamp(25px, 7vw, 34px); }
.modal-head { flex: 0 0 auto; display: flex; justify-content: space-between; align-items: start; gap: var(--space-3); padding: var(--space-4); background: var(--surface-warm); color: var(--text-brand); }
.modal-body { min-height: 0; padding: var(--space-4); overflow-y: auto; overscroll-behavior: contain; }
.modal-body .btn { width: 100%; margin-top: var(--space-3); }
.modal-body :is(a, button, input, select) { scroll-margin-block: var(--space-3); }
.close { flex: none; min-width: var(--target-min); min-height: var(--target-min); border: 0; background: none; color: var(--text-brand); font-size: 27px; line-height: 1; }
.progress { margin-bottom: var(--space-2); font-weight: var(--fw-bold); text-transform: uppercase; letter-spacing: .06em; }
.success-icon { display: inline-flex; align-items: center; justify-content: center; width: 50px; height: 50px; margin-bottom: var(--space-4); border-radius: 50%; background: var(--surface-warm); color: var(--text-brand); font-size: 25px; }
.booking-ticket { display: grid; gap: var(--space-3); margin: var(--space-4) 0; padding: var(--space-4); border: 1px solid var(--text-brand); background: var(--surface-warm); color: var(--text-brand); }
.booking-ticket strong { font-size: var(--fs-400); overflow-wrap: anywhere; }
.mail-details { margin: var(--space-4) 0; padding: var(--space-4); border: 1px solid var(--border-field); }
.mail-details summary { min-height: var(--target-min); color: var(--text-brand); font-weight: var(--fw-bold); cursor: pointer; }
.mail-details p { margin: var(--space-2) 0; overflow-wrap: anywhere; }
.mail-card { margin: var(--space-3) 0; padding: var(--space-3); background: var(--surface-warm); color: var(--text-brand); }
.mail-card strong { display: block; }
.mail-card .small { color: inherit; }
#regSlot { margin-top: var(--space-4); }
#feedbackGate, #feedbackSuccess { display: grid; gap: var(--space-4); }

/* ---------- 6. Utilitaires ---------- */
.u-purple { color: var(--text-brand); }
.u-mt-12 { margin-top: var(--space-3); }
.u-mb-12 { margin-bottom: var(--space-3); }
.u-mb-20 { margin-bottom: var(--space-5); }
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

/* ---------- 7. Responsive (progressive enhancement) ---------- */
@media (min-width: 480px) {
  .audience { gap: var(--space-3); padding: var(--space-5); }
  .audiences { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .meta { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .meta > div:last-child { grid-column: 1 / -1; }
  .hero-actions { flex-direction: row; }
  .hero-actions .btn { width: auto; }
  .brand img { width: 115px; }
  .detail { grid-template-columns: 7.5rem minmax(0, 1fr); }
  .ticket-top, .ticket-bottom { flex-wrap: nowrap; }
  .replay-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 768px) {
  .hero-grid { grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); align-items: center; }
  .hero-copy { padding-block: var(--space-5); }
  .hero-photos { height: 410px; }
  .meta { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .meta > div:last-child { grid-column: auto; }
  .program-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .session { min-height: 225px; }
  .intro-grid, .practical-grid, .duo-grid, .replay-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-6); }
  .intro-grid { align-items: end; }
  .duo-grid, .replay-grid { align-items: center; }
  .planner-panel { padding: var(--space-6); }
  .brand-name { display: block; }
  .brand img { width: 128px; }
  .final-cta .wrap { flex-direction: row; justify-content: space-between; align-items: center; }
  .final-cta .btn, .question-form .btn, .duo-copy .btn { width: auto; justify-self: start; }
  .footer-inner { grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; column-gap: var(--space-7); }
  .modal-head { padding: var(--space-5); }
  .modal-body { padding: var(--space-5); }
}
@media (min-width: 1024px) {
  .hero { padding: var(--space-7) 0 var(--space-6); }
  .hero-grid { grid-template-columns: minmax(0, 1.13fr) minmax(0, .87fr); gap: var(--space-6); }
  .hero-photos { height: 500px; }
  .photo-note { left: -12px; }
  .planner-grid, .wall-grid { grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: var(--space-7); }
  .program-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .audiences { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .section-head { flex-direction: row; justify-content: space-between; align-items: end; }
}
@media (min-width: 1200px) {
  .menu { display: none; }
  .brand { margin-right: 0; }
  .nav-inner { gap: var(--space-5); }
  .nav-links {
    display: flex; position: static; flex: 1; flex-direction: row; justify-content: center; align-items: center; gap: var(--space-4);
    max-height: none; overflow: visible; padding: 0; border: 0; background: none;
  }
  .nav-links a { white-space: nowrap; }
  .nav .btn { padding: .8rem 1.3rem; }
}
@media (max-width: 379px) {
  .nav-inner { gap: var(--space-1); }
  .nav .btn { padding-inline: .5rem; }
  .nav .btn .arrow { display: none; }
}
@media (max-width: 767px) {
  .final-cta .btn, .question-form .btn, .duo-copy .btn { width: 100%; }
}

/* ---------- 8. Compatibilité avec le module d'accessibilité (fichiers inchangés) ---------- */
body .a11y-panel { max-width: calc(100vw - 24px); max-height: calc(100dvh - 96px); font-size: var(--fs-100); }
body .a11y-panel :is(.a11y-btn, .a11y-switch, .a11y-range, .a11y-status) { font-size: var(--fs-100); }
body .a11y-panel :is(.a11y-btn, .a11y-switch) { min-height: var(--target-min); }
body .a11y-panel .a11y-range input { min-width: 0; }
html.a11y-zoomed body dialog { zoom: var(--a11y-zoom, 1); max-height: calc((100dvh - 24px) / var(--a11y-zoom, 1)); width: min(560px, calc((100vw - 20px) / var(--a11y-zoom, 1))); }
html.a11y-zoomed body .nav-inner { flex-wrap: wrap; }
html.a11y-zoomed body .hero h1 { font-size: clamp(32px, 9vw, 84px); overflow-wrap: anywhere; }
html.a11y-zoomed body .nav .btn { white-space: normal; }
html.a11y-zoomed body .nav-links { display: none; position: absolute; inset: 100% 0 auto; flex-direction: column; align-items: stretch; max-height: 50dvh; overflow-y: auto; padding: var(--space-3) var(--space-5); background: var(--surface-warm); }
html.a11y-zoomed body .nav-links.open { display: flex; }
html.a11y-zoomed body .menu { display: block; }
html.a11y-zoomed body :is(.hero-grid, .planner-grid, .wall-grid, .duo-grid, .practical-grid, .intro-grid, .replay-grid) { grid-template-columns: minmax(0, 1fr); }
html.a11y-zoomed body :is(.audiences, .program-grid) { grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); }
html.a11y-contrast body .planner-copy .small { color: #fff; }

/* ---------- 9. Préférences système ---------- */
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .btn:hover { transform: none; }
}
@media print {
  .nav, .topline, .hero-actions, .final-cta, .toast, dialog, .a11y-fab, .a11y-panel { display: none !important; }
  .section { padding-block: var(--space-5); }
}
```

## Annexe C — `js/theme.js` (complet)

```js
/* =====================================================================
   Thème clair / sombre
   - Par défaut : préférence du système (prefers-color-scheme).
   - Le bouton #themeToggle force un thème et le mémorise
     (localStorage, clé "gfe27-theme").
   - Le mode « contraste renforcé » du module d'accessibilité impose
     un rendu clair : le bouton est alors masqué.
   Le script en ligne du <head> applique le choix mémorisé avant
   l'affichage, pour éviter un flash clair.
   ===================================================================== */
(() => {
  const KEY = 'gfe27-theme';
  const root = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const contrast = () => root.classList.contains('a11y-contrast');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : media.matches);

  const sync = () => {
    const dark = isDark() && !contrast();
    if (btn) {
      btn.setAttribute('aria-pressed', String(dark));
      btn.hidden = contrast();
    }
    if (meta) meta.content = dark ? '#15111c' : '#5219ad';
  };

  btn?.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch {}
    sync();
  });

  // Le système change de thème et l'utilisateur n'a rien choisi : on suit.
  media.addEventListener?.('change', () => { if (!stored()) sync(); });

  // Le module d'accessibilité ajoute ou retire .a11y-contrast sur <html>.
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });

  sync();
})();
```

## Annexe D — `styleguide.html` (complet)

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Design system — Grand Forum de l’Éducation 2027</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#5219ad">
  <script>(function () { try { var t = localStorage.getItem('gfe27-theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {} })();</script>
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/style.css">
  <style>
    /* Styles propres à cette page de référence uniquement */
    .sg-head { padding-block: var(--space-7) var(--space-6); background: var(--surface-warm); color: var(--text-brand); }
    .sg-head h1 { font-family: var(--font-display); font-size: clamp(2.5rem, 1rem + 6vw, 5rem); line-height: var(--lh-display); margin: var(--space-4) 0; }
    .sg-section { padding-block: var(--space-7); border-bottom: 1px solid var(--border-rule); }
    .sg-section > .wrap > h2 { font-size: var(--fs-500); margin-bottom: var(--space-2); }
    .sg-lead { max-width: 44rem; margin-bottom: var(--space-5); color: var(--text-muted); }
    .sg-grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr)); }
    .swatch { border: 1px solid var(--border-card); background: var(--surface-raised); border-radius: var(--radius-s); overflow: hidden; }
    .swatch-chip { height: 72px; }
    .swatch-body { padding: var(--space-3); }
    .swatch code, .sg code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .95rem; }
    .scale-row { display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr); gap: var(--space-4); align-items: baseline; padding-block: var(--space-3); border-top: 1px solid var(--border-card); }
    .scale-row > * { min-width: 0; overflow-wrap: anywhere; }
    .space-bar { height: 16px; background: var(--action); border-radius: 2px; }
    .demo-row { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; margin-bottom: var(--space-4); }
    .demo-dark { padding: var(--space-5); background: var(--surface-brand); color: var(--text-on-brand); border-radius: var(--radius-s); }
    .sg-table { width: 100%; border-collapse: collapse; }
    .sg-table th, .sg-table td { padding: var(--space-2) var(--space-3); border-top: 1px solid var(--border-card); text-align: left; vertical-align: top; }
    .sg-scroll { overflow-x: auto; }
    .grid-demo { display: grid; gap: var(--grid-gap); grid-template-columns: repeat(4, 1fr); }
    .grid-demo span { height: 48px; background: var(--surface-lilac); border: 1px dashed var(--border-field); }
    @media (min-width: 768px) { .grid-demo { grid-template-columns: repeat(8, 1fr); } }
    @media (min-width: 1024px) { .grid-demo { grid-template-columns: repeat(12, 1fr); } }
    .is-focus { outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset); box-shadow: 0 0 0 3px var(--focus-halo); }
    .is-hover { background: var(--action-hover); transform: translateY(-2px); }
    .sg-head-row { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; margin-top: var(--space-4); }
    .role-chip { display: inline-block; width: 18px; height: 18px; vertical-align: -4px; margin-right: 6px; border: 1px solid var(--border-field); border-radius: 3px; }
  </style>
</head>
<body class="sg">
<a class="skip" href="#main">Aller au contenu principal</a>
<header class="sg-head">
  <div class="wrap">
    <span class="eyebrow">Grand Forum de l’Éducation 2027 · V10</span>
    <h1>Design system</h1>
    <p>Référence vivante des tokens et composants du site. Mobile-first, conçu pour 320 px puis enrichi à 480, 768, 1024 et 1200 px. Tous les composants ci-dessous utilisent les vraies feuilles <code>tokens.css</code> et <code>style.css</code>.</p>
    <div class="sg-head-row">
      <a class="btn secondary" href="index.html">Retour au site</a>
      <button class="theme-toggle" id="themeToggle" type="button" aria-pressed="false" aria-label="Thème sombre">
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>
      </button>
      <span class="small">Basculez pour voir chaque composant en thème sombre.</span>
    </div>
  </div>
</header>
<main id="main" tabindex="-1">

<section class="sg-section" aria-labelledby="c-title">
  <div class="wrap">
    <h2 id="c-title">1. Couleurs : primitives de la charte</h2>
    <p class="sg-lead">Palette du Brandbook AlphaOmega, conservée de la V9. Chaque couleur de texte est indiquée avec son contraste sur blanc. Seuils WCAG 2.2 AA : 4,5:1 pour le texte, 3:1 pour les grands textes et les bordures de composants.</p>
    <div class="sg-grid" id="swatches"></div>
  </div>
</section>

<section class="sg-section" aria-labelledby="t-title">
  <div class="wrap">
    <h2 id="t-title">2. Typographie</h2>
    <p class="sg-lead">Polices système (aucune requête réseau). Titre d’accroche en police condensée. Échelle fluide avec <code>clamp()</code> ; plancher de 16 px pour tout texte, y compris les mentions et libellés.</p>
    <div class="scale-row"><code>--fs-700</code><span style="font-family:var(--font-display);font-size:var(--fs-700);font-weight:900;line-height:var(--lh-display);color:var(--text-brand)">On a tous</span></div>
    <div class="scale-row"><code>--fs-600 · h2</code><h3 style="font-size:var(--fs-600);font-weight:800">Venez avec vos questions.</h3></div>
    <div class="scale-row"><code>--fs-500</code><span style="font-size:var(--fs-500);font-weight:800">Est-ce qu’il y a un avenir pour les jeunes ?</span></div>
    <div class="scale-row"><code>--fs-400 · h3</code><span style="font-size:var(--fs-400);font-weight:700">Qu’est-ce qui vous intéresse ?</span></div>
    <div class="scale-row"><code>--fs-300 · chapô</code><span style="font-size:var(--fs-300)">Une journée gratuite pour écouter, comprendre et agir ensemble.</span></div>
    <div class="scale-row"><code>--fs-200</code><span style="font-size:var(--fs-200)">Texte courant confortable, interlignage 1,55 à 1,6.</span></div>
    <div class="scale-row"><code>--fs-100 · minimum</code><span>Mentions, libellés, étiquettes : jamais sous 16 px.</span></div>
  </div>
</section>

<section class="sg-section" aria-labelledby="s-title">
  <div class="wrap">
    <h2 id="s-title">3. Espacements et grille</h2>
    <p class="sg-lead">Base 4 px. Les sections respirent avec <code>--section-pad</code> (48 → 90 px). Grille de 4 colonnes sur mobile, 8 sur tablette, 12 sur desktop ; conteneur maximal 1260 px ; gouttière fluide 16 → 48 px.</p>
    <div id="spaces"></div>
    <h3 class="u-mt-12 u-mb-12">Grille (redimensionnez la fenêtre)</h3>
    <div class="grid-demo" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
    <h3 class="u-mt-12 u-mb-12">Points de rupture</h3>
    <div class="sg-scroll" role="region" aria-label="Tableau des points de rupture" tabindex="0">
    <table class="sg-table">
      <thead><tr><th scope="col">Largeur</th><th scope="col">Changements</th></tr></thead>
      <tbody>
        <tr><td>Base (320 px)</td><td>Une colonne, boutons pleine largeur, menu repliable</td></tr>
        <tr><td>≥ 480 px</td><td>Cartes publics sur 2 colonnes, boutons côte à côte</td></tr>
        <tr><td>≥ 768 px</td><td>Sections en 2 colonnes, programme sur 2 colonnes, nom du forum dans l’en-tête</td></tr>
        <tr><td>≥ 1024 px</td><td>Publics et programme sur 3 colonnes, titres de section alignés</td></tr>
        <tr><td>≥ 1200 px</td><td>Navigation principale visible, menu masqué</td></tr>
      </tbody>
    </table>
    </div>
  </div>
</section>

<section class="sg-section" aria-labelledby="b-title">
  <div class="wrap">
    <h2 id="b-title">4. Boutons et puces</h2>
    <p class="sg-lead">Cible minimale 44 × 44 px. Survol : fond plus foncé et léger soulèvement (supprimé si l’utilisateur réduit les animations). Focus : anneau sarcelle de 3 px doublé de blanc, crème sur fond violet.</p>
    <div class="demo-row">
      <button class="btn" type="button">Primaire</button>
      <button class="btn is-hover" type="button">Survol</button>
      <button class="btn is-focus" type="button">Focus clavier</button>
      <button class="btn" type="button" disabled style="background:var(--surface-disabled);color:var(--text-disabled)">Désactivé</button>
    </div>
    <div class="demo-row">
      <button class="btn secondary" type="button">Secondaire</button>
      <button class="btn secondary is-focus" type="button">Secondaire focus</button>
      <a class="btn secondary" href="#b-title">Lien bouton <span aria-hidden="true">↓</span></a>
    </div>
    <div class="demo-dark demo-row">
      <button class="btn light" type="button">Clair sur violet</button>
      <button class="btn light" type="button" style="outline:3px solid var(--focus-on-brand);outline-offset:3px;box-shadow:0 0 0 3px var(--focus-halo-on-brand)">Focus sur violet</button>
    </div>
    <div class="demo-row" role="group" aria-label="Exemple de filtres">
      <button class="chip" type="button" aria-pressed="true">Tous</button>
      <button class="chip" type="button" aria-pressed="false">IA</button>
      <button class="chip" type="button" aria-pressed="false">Orientation</button>
      <button class="vote" type="button" aria-pressed="false" aria-label="Voter (exemple)"><span aria-hidden="true">↑</span><strong>96</strong></button>
      <button class="vote" type="button" aria-pressed="true" aria-label="Vote enregistré (exemple)"><span aria-hidden="true">↑</span><strong>97</strong></button>
    </div>
  </div>
</section>

<section class="sg-section" aria-labelledby="f-title">
  <div class="wrap">
    <h2 id="f-title">5. Formulaires</h2>
    <p class="sg-lead">Libellé visible au-dessus de chaque champ, aide liée par <code>aria-describedby</code>, erreur annoncée et signalée par la couleur, une bordure épaisse et un texte. Champs à 16 px minimum pour éviter le zoom automatique sur iOS.</p>
    <div class="practical-grid">
      <div>
        <div class="field">
          <label class="field-label" for="sg1">Champ standard</label>
          <input id="sg1" placeholder="Camille" aria-describedby="sg1h">
          <p class="small" id="sg1h">Texte d’aide.</p>
        </div>
        <div class="field">
          <label class="field-label" for="sg2">Champ en erreur</label>
          <input id="sg2" aria-invalid="true" value="2012-05-01" aria-describedby="sg2e">
          <p class="field-error" id="sg2e">Vous devez avoir au moins 18 ans pour poursuivre avec ce profil.</p>
        </div>
        <fieldset class="age-gated" disabled>
          <div class="field">
            <label class="field-label" for="sg3">Champ désactivé</label>
            <input id="sg3" value="Verrouillé">
          </div>
        </fieldset>
      </div>
      <div>
        <div class="field">
          <span class="field-label" id="sgtopics">Pastilles à choix multiples</span>
          <div class="choice-list" role="group" aria-labelledby="sgtopics">
            <label><input type="checkbox" checked><span>IA</span></label>
            <label><input type="checkbox"><span>Orientation</span></label>
            <label><input type="checkbox"><span>Santé mentale</span></label>
          </div>
        </div>
        <fieldset class="email-preferences">
          <legend>Groupe de cases</legend>
          <label class="inline-check"><input type="checkbox"> J’accepte de recevoir trois rappels (facultatif, décoché par défaut).</label>
        </fieldset>
        <p class="party-summary">3 places · 1 parent et 2 enfants</p>
      </div>
    </div>
  </div>
</section>

<section class="sg-section" aria-labelledby="k-title">
  <div class="wrap">
    <h2 id="k-title">6. Cartes et contenus</h2>
    <p class="sg-lead">Cartes publics : une couleur par profil, toujours avec un contraste supérieur à 7:1. Cartes de session : étiquette thème · format, horaire, titre, description, action.</p>
    <div class="audiences" style="margin-top:0">
      <button class="audience" type="button"><span class="num">01 / Je suis</span><span class="audience-title">Parent</span><span class="audience-desc">Crème · violet</span></button>
      <button class="audience" type="button"><span class="num">02 / Je suis</span><span class="audience-title">Étudiant</span><span class="audience-desc">Bleu · sarcelle</span></button>
      <button class="audience" type="button"><span class="num">03 / Je suis</span><span class="audience-title">Enseignant</span><span class="audience-desc">Lilas · violet profond</span></button>
    </div>
    <div class="program-grid u-mt-12">
      <article class="session"><div class="session-top"><span class="tag">IA · Table ronde</span><span class="time">09:30</span></div><h3>Titre de session</h3><p>Description courte de la session.</p><button class="bookmark" type="button" aria-pressed="false">＋ Ajouter à mon parcours</button></article>
      <article class="question"><div><span class="tag">Orientation</span><p>Question de la communauté ?</p></div><button class="vote" type="button" aria-label="Voter (exemple)"><span aria-hidden="true">↑</span><strong>96</strong></button></article>
    </div>
    <div class="faq u-mt-12">
      <details open><summary>Accordéon ouvert</summary><p>Réponse de la FAQ. Le marqueur natif de <code>&lt;details&gt;</code> est conservé.</p></details>
      <details><summary>Accordéon fermé</summary><p>Contenu.</p></details>
    </div>
    <div class="pause-note">Encadré d’information.</div>
  </div>
</section>

<section class="sg-section" aria-labelledby="r-title">
  <div class="wrap">
    <h2 id="r-title">7. Règles d’accessibilité et de performance</h2>
    <div class="sg-scroll" role="region" aria-label="Tableau des règles d’accessibilité et de performance" tabindex="0">
    <table class="sg-table">
      <thead><tr><th scope="col">Règle</th><th scope="col">Application</th></tr></thead>
      <tbody>
        <tr><td>Contrastes</td><td>Texte ≥ 4,5:1, grands textes et bordures de composants ≥ 3:1. Le filet <code>--border</code> (2,3:1) reste décoratif.</td></tr>
        <tr><td>Focus</td><td>Toujours visible, jamais supprimé ; double anneau adapté au fond.</td></tr>
        <tr><td>Cibles tactiles</td><td>44 × 44 px minimum.</td></tr>
        <tr><td>Texte</td><td>16 px minimum, interlignage ≥ 1,5, pas de texte en image.</td></tr>
        <tr><td>Images</td><td>AVIF puis WebP puis JPEG via <code>&lt;picture&gt;</code>, <code>srcset</code>, dimensions déclarées, <code>loading="lazy"</code> sauf l’image principale (<code>fetchpriority="high"</code>).</td></tr>
        <tr><td>Animations</td><td>Transitions ≤ 200 ms sur couleur et position ; supprimées avec <code>prefers-reduced-motion</code> ou le module d’accessibilité.</td></tr>
        <tr><td>Polices</td><td>Système par défaut. Toute police de marque : WOFF2 auto-hébergé, sous-ensemble latin, <code>font-display: swap</code>, deux graisses maximum.</td></tr>
        <tr><td>Thème sombre</td><td>Préférence système par défaut, bouton à état (<code>aria-pressed</code>) dans l’en-tête, choix mémorisé. Mêmes seuils de contraste que le thème clair ; le contraste renforcé impose le clair.</td></tr>
        <tr><td>Budget de page</td><td>Moins de 200 Ko transférés pour la page d’accueil, LCP &lt; 2,5 s en 4G.</td></tr>
      </tbody>
    </table>
    </div>
  </div>
</section>
<section class="sg-section" aria-labelledby="d-title">
  <div class="wrap">
    <h2 id="d-title">8. Rôles de couleur et thème sombre</h2>
    <p class="sg-lead">Les composants n’utilisent que des rôles. Le thème sombre redéfinit les rôles, jamais les composants. Il s’applique selon la préférence du système ou le bouton de l’en-tête (choix mémorisé). Le mode « contraste renforcé » du module d’accessibilité impose toujours le thème clair.</p>
    <div class="sg-scroll" role="region" aria-label="Tableau des rôles de couleur" tabindex="0">
    <table class="sg-table">
      <thead><tr><th scope="col">Rôle</th><th scope="col">Clair</th><th scope="col">Sombre</th><th scope="col">Usage</th></tr></thead>
      <tbody id="roles"></tbody>
    </table>
    </div>
  </div>
</section>
</main>
<script src="js/theme.js" defer></script>
<script>
(() => {
  const L = h => { const c = [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const cr = (a, b) => { const x = L(a), y = L(b); return ((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(1).replace('.', ','); };
  const sw = [
    ['--purple', '#5219ad', 'Violet AlphaOmega : actions, titres'], ['--purple-deep', '#35186d', 'Texte courant, survol'],
    ['--night', '#271b36', 'Texte très foncé'], ['--teal', '#005e5e', 'Focus, accent « duo »'],
    ['--bordeaux', '#991859', 'Erreurs, carte journaliste'], ['--plum', '#620f54', 'Carte association'],
    ['--grey-700', '#424237', 'Texte secondaire'], ['--line-strong', '#75648c', 'Bordures de champs'],
    ['--cream', '#fff5de', 'Fond chaleureux'], ['--blue', '#ebf6ff', 'Fond frais'], ['--lilac', '#f0f0ff', 'Fond lilas'],
    ['--glacier', '#e7fafe', 'Fond glacier'], ['--sand', '#f7f7e6', 'Fond sable'], ['--light', '#f3f5f5', 'Fond programme'],
    ['--border', '#b4a7c7', 'Filet décoratif']
  ];
  document.getElementById('swatches').innerHTML = sw.map(([n, h, u]) => `<div class="swatch"><div class="swatch-chip" style="background:${h}"></div><div class="swatch-body"><strong>${u}</strong><br><code>${n}</code> · <code>${h}</code><br><span class="small">${cr(h, '#ffffff')}:1 sur blanc · ${cr(h, '#fff5de')}:1 sur crème</span></div></div>`).join('');
  const sp = [['--space-1', 4], ['--space-2', 8], ['--space-3', 12], ['--space-4', 16], ['--space-5', 24], ['--space-6', 32], ['--space-7', 48], ['--space-8', 64], ['--space-9', 96]];
  const roles = [
    ['--surface-page', '#ffffff', '#15111c', 'Fond de page'], ['--surface-warm', '#fff5de', '#211a2b', 'Accueil, en-tête, mur, pied de page'],
    ['--surface-raised', '#ffffff', '#241e2f', 'Cartes, panneau, modale'], ['--surface-brand', '#5219ad', '#33157a', 'Bandeau, parcours, appel final'],
    ['--text', '#35186d', '#efe9f7', 'Texte courant'], ['--text-muted', '#424237', '#c5bdd1', 'Texte secondaire'],
    ['--text-brand', '#5219ad', '#c7b0ff', 'Titres, liens, libellés de marque'], ['--action', '#5219ad', '#c7b0ff', 'Fond des boutons et états actifs'],
    ['--on-action', '#ffffff', '#1b0f38', 'Texte sur bouton'], ['--border-field', '#75648c', '#9a8cb3', 'Bordures de champs'],
    ['--focus', '#005e5e', '#7fd8d1', 'Anneau de focus'], ['--text-danger', '#991859', '#ff9cc2', 'Erreurs']
  ];
  document.getElementById('roles').innerHTML = roles.map(([n, l, d, u]) => `<tr><td><code>${n}</code></td><td><span class="role-chip" style="background:${l}"></span><code>${l}</code></td><td><span class="role-chip" style="background:${d}"></span><code>${d}</code></td><td>${u}</td></tr>`).join('');
  document.getElementById('spaces').innerHTML = sp.map(([n, v]) => `<div class="scale-row"><code>${n} · ${v} px</code><div class="space-bar" style="width:${v * 3}px;max-width:100%"></div></div>`).join('');
})();
</script>
</body>
</html>
```

## Annexe E — `tools/optimiser-images.py` (complet)

```python
"""Génère les variantes AVIF, WebP et JPEG des photos, le logo réduit.

Usage : python3 tools/optimiser-images.py   (depuis la racine du site)
Prérequis : Pillow >= 11.3 (support AVIF natif) — sinon : pip install pillow-avif-plugin
Les originaux sont conservés dans assets/images/originaux/.
"""
from pathlib import Path
import shutil
from PIL import Image
try:
    import pillow_avif  # noqa: F401  (plugin facultatif pour les anciennes versions de Pillow)
except ImportError:
    pass

DOSSIER = Path('assets/images')
ORIG = DOSSIER / 'originaux'
# nom du fichier JPEG d'origine -> largeurs à produire (la plus grande = largeur native)
PLAN = {
    'eleve-en-classe': [400, 578],
    'eleves-en-classe': [400, 759],
    'lecture': [320, 502],
    'carnets-et-crayons': [400, 660],
}

ORIG.mkdir(exist_ok=True)
for nom, largeurs in PLAN.items():
    src = DOSSIER / f'{nom}.jpg'
    if src.exists():
        shutil.move(src, ORIG / src.name)
    if not (ORIG / f'{nom}.jpg').exists():
        print(f'{nom}.jpg introuvable : ignoré (déjà converti ?)')
        continue
    im = Image.open(ORIG / f'{nom}.jpg').convert('RGB')
    for w in largeurs:
        h = round(im.height * w / im.width)
        r = im if w == im.width else im.resize((w, h), Image.LANCZOS)
        r.save(DOSSIER / f'{nom}-{w}.avif', 'AVIF', quality=55)
        r.save(DOSSIER / f'{nom}-{w}.webp', 'WEBP', quality=78, method=6)
        r.save(DOSSIER / f'{nom}-{w}.jpg', 'JPEG', quality=80, optimize=True, progressive=True)
        print(f'{nom}-{w} : {w}x{h}')

logo = DOSSIER / 'logo-alphaomega.png'
if logo.exists():
    shutil.copy(logo, ORIG / logo.name)
    im = Image.open(logo).convert('RGBA')
    r = im.resize((300, round(im.height * 300 / im.width)), Image.LANCZOS)
    r.quantize(colors=64, method=Image.FASTOCTREE).save(DOSSIER / 'logo-alphaomega-300.png', optimize=True)
    print('logo-alphaomega-300.png :', r.size)
```
