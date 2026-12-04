# Grand Forum de l’Éducation 2027 — Prototype DC Playoffs (V8)

Site statique, sans dépendance, reprenant la V8 validée. Les technologies et ressources sont séparées.

## Démarrage

1. Décompresser l’archive en conservant l’arborescence.
2. Ouvrir `index.html` dans un navigateur récent (Chrome, Firefox, Safari ou Edge).

Pour le développement, il est recommandé de servir le dossier via HTTP local (par exemple avec l’extension Live Server de VS Code, ou Python 3) :

```bash
cd grand-forum-education-2027
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:8000`. Aucun `npm install` n’est nécessaire. Arrêter le serveur avec Ctrl+C.

## Arborescence

```text
grand-forum-education-2027/
├── index.html             # Structure et contenu
├── css/
│   └── style.css          # Styles, responsive, focus, accessibilité
├── js/
│   └── script.js          # Interactions, validation, téléchargements
├── assets/
│   └── images/            # Logo et photographies provenant du Brandbook fourni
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

## Limites de la démonstration

Ce projet ne contient ni serveur applicatif, ni base de données centralisée, ni service de messagerie. Aucun e-mail n’est envoyé, aucune place officielle n’est réservée, et les contributions et avis ne sont pas transmis. Les favoris et votes utilisent le stockage local du navigateur si disponible. Les autres données saisies ne sont pas conservées par le prototype. Les liens vers les sites officiels et le partage natif peuvent nécessiter Internet ou un contexte HTTPS/localhost.

Pour la production : ajouter un backend sécurisé, une billetterie, une base de données, la validation serveur de la majorité, une gestion durable du consentement et des désinscriptions, un service de messagerie avec planification des rappels et une modération des questions. Les contenus et horaires 2027, les droits sur les images et la conformité RGAA devront être validés. Les polices propriétaires de la charte ne sont pas fournies ; les alternatives du prototype sont conservées.
