# papynotes

En ligne : https://papygrant.github.io/papynotes/

Carnet de notes pour les seeds d'Ocarina of Time Randomizer ([ootrandomizer.com](https://ootrandomizer.com)).

Une page HTML statique, sans dépendance ni étape de build : GitHub Pages sert directement les fichiers du dépôt.

- Tout tient sur un écran : blocs compacts en colonnes, défilement seulement dans les blocs très longs.
- Fiches : Standard, Tournoi Fr, League, RSL, Mix Pool, Coop, Multi, Allsanity, versions « Com », fiche vierge. On ajoute ou retire des blocs et des lignes, puis « Enregistrer la fiche » garde la structure sous un nom (ou remplace une fiche existante, avec retour possible à l'original).
- Settings à cocher : chaque setting affiche son bloc (spawns, ER donjons, Mix Pool, shopsanity, keysanity, âmes…).
- Menus déroulants : zones pour les Paths, checks pour Always et Sometimes, noms des boss, objets… « Autre (texte libre)… » permet une saisie libre, et ce qui est saisi est ajouté aux listes pour la suite.
- Les objets se choisissent par icône (sprites du dossier `icons/`, sinon pictogramme dessiné), nom au survol.
- Recherche « Où est… », annuler, colonne J1/J2 pour deux joueurs.

La seed en cours n'est pas enregistrée : elle reste dans l'onglet (sessionStorage, pour survivre à un rechargement) et disparaît à sa fermeture. Les fiches et les ajouts aux listes sont gardés dans le navigateur (localStorage) ; hébergée comme Artifact Claude, la page les enregistre aussi sur le compte de l'utilisateur.

## Organisation du code

```
index.html            structure de la page (en-tête, fenêtres)
css/style.css         styles
icons/                sprites des objets (nom-en-minuscules-avec-tirets.png)
js/
  data/lists.js       listes du jeu : zones, checks, objets, chants… (un élément par ligne)
  data/presets.js     fiches intégrées (blocs affichés, checks Always)
  data/blocks.js      définition des blocs : colonnes, lignes de départ, case dans Settings
  data/sources.js     listes proposées par chaque menu déroulant
  icons.js            sprites et pictogrammes des objets, groupes du sélecteur
  store.js            état, format enregistré, migrations, fiches, localStorage
  sync.js             enregistrement sur le compte (seulement en Artifact Claude)
  options.js          menus déroulants et saisies libres
  render.js           affichage des blocs et recherche
  actions.js          modifications avec annulation
  picker.js           sélecteur d'objets
  fiches.js           fenêtre « Enregistrer la fiche »
  main.js             point d'entrée, événements
```

Ajouter un lieu, un check ou un objet : une ligne dans `js/data/lists.js`.
Ajouter un bloc : une entrée dans `js/data/blocks.js` (il apparaît dans Settings, « + Ajouter un bloc » et la recherche).
Ajouter une fiche : une entrée dans `js/data/presets.js`.

Les fiches enregistrées gardent leurs clés : identifiants de blocs, champs des colonnes, noms des fiches et des listes. Ne les renomme pas sans ajouter une migration dans `store.js`.

Les scripts sont des modules JavaScript : pour tester en local, lance un petit serveur (`python3 -m http.server` dans le dossier) au lieu d'ouvrir `index.html` directement.
