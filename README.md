# papynotes

En ligne : https://papygrant.github.io/papynotes/

Carnet de notes pour les seeds d'Ocarina of Time Randomizer ([ootrandomizer.com](https://ootrandomizer.com)).

Application [Vue 3](https://vuejs.org) en TypeScript, construite avec [Vite](https://vite.dev) et publiée sur GitHub Pages.
L'interface utilise les composants de [Nuxt UI](https://ui.nuxt.com) (version gratuite, licence MIT) et [Tailwind CSS](https://tailwindcss.com).

- Tout tient sur un écran : blocs compacts en colonnes, défilement seulement dans les blocs très longs.
- Fiches : Standard, Tournoi Fr, League, RSL, Mix Pool, Coop, Multi, Allsanity, versions « Com », fiche vierge. On ajoute ou retire des blocs et des lignes, puis « Enregistrer la fiche » garde la structure sous un nom. Toute fiche peut être supprimée ; les fiches d'origine se rétablissent.
- Settings à cocher : chaque setting affiche son bloc (spawns, ER donjons, Mix Pool, shopsanity, keysanity, âmes…).
- Menus déroulants : zones pour les Paths, checks pour Always et Sometimes, noms des boss, objets… Chaque menu a une recherche : taper un nom absent de la liste propose de le créer, et il est ajouté aux listes pour la suite.
- Les objets se choisissent par icône (sprites du dossier `public/icons/`, sinon pictogramme dessiné), nom au survol.
- Recherche « Où est… », annuler, colonne J1/J2 pour deux joueurs.

La seed en cours n'est pas enregistrée : elle reste dans l'onglet (sessionStorage, pour survivre à un rechargement) et disparaît à sa fermeture. Les fiches et les ajouts aux listes sont gardés dans le navigateur (localStorage) ; hébergée comme Artifact Claude, la page les enregistre aussi sur le compte de l'utilisateur.

## Développer

Il faut Node.js 20.19 ou plus récent.

```
npm install        # une fois
npm run dev        # serveur local avec rechargement automatique
npm test           # tests
npm run build      # vérification des types puis build dans dist/
```

Chaque pull request est vérifiée (types, tests, build) par GitHub Actions. Chaque push sur `main` publie le site
(`.github/workflows/deploy.yml`). Réglage à faire une fois : Settings > Pages > Source = « GitHub Actions ».

## Organisation du code

```
index.html                  page de départ (Vite)
public/icons/               sprites des objets (nom-en-minuscules-avec-tirets.png)
src/
  main.ts                   démarrage
  App.vue                   page : bandeau, blocs, fenêtres, raccourcis
  components/               interface, un composant par élément
    AppHeader.vue           fiche, nouvelle seed, settings, annuler, état
    SearchBox.vue           recherche « Où est… »
    BlockList.vue           blocs affichés et « + Ajouter un bloc… »
    NoteBlock.vue           un bloc (titre, colonnes, lignes ou texte libre)
    NoteRowView.vue         une ligne (cellules, joueur, Fait, Supprimer)
    RowCell.vue             une cellule (menu, texte libre, nombre, objet)
    OptionMenu.vue          menu avec recherche, création d'une entrée et bouton Effacer
    ItemPicker.vue          sélecteur d'objets par icône
    ItemIcon.vue            icône d'un objet
    SettingsDialog.vue      fenêtre Settings
    FicheDialog.vue         fenêtre « Enregistrer la fiche »
  stores/
    notebook.ts             état (bibliothèque + seed en cours) et toutes les actions qui le modifient
    ui.ts                   état de l'interface non enregistré (recherche, sélecteur)
  domain/                   règles métier, sans Vue ni navigateur (testées)
    types.ts                types du modèle
    seed.ts                 créer une seed, changer de fiche, afficher un bloc
    fiche.ts                fiches intégrées et enregistrées
    options.ts              listes des menus et saisies libres
    search.ts               recherche
  storage/                  enregistrement
    storedFormat.ts         traduction modèle <-> format enregistré
    browserStorage.ts       localStorage (fiches) et sessionStorage (seed en cours)
    accountSync.ts          compte Claude quand la page tourne comme Artifact
    claudeHost.ts           types des services de l'hôte Artifact
  data/                     données du jeu, un élément par ligne
    lists.ts                zones, checks, objets, chants…
    presets.ts              fiches intégrées et leurs checks Always
    blocks.ts               définition des blocs et des cases Settings
    sources.ts              listes proposées par chaque menu
    itemIcons.ts            sprites, pictogrammes, groupes du sélecteur
  styles/global.css         thème (couleurs Nuxt UI, or sur graphite) et mise en page des blocs
auto-imports.d.ts, components.d.ts   types générés par Nuxt UI (à garder dans le dépôt)
tests/                      tests (Vitest)
```

Règles :

- Interface : utiliser les composants Nuxt UI (`UButton`, `USelectMenu`, `UModal`…) et les classes Tailwind ; les couleurs du thème sont dans `src/styles/global.css` et `vite.config.ts` (pas de vert).
- Les composants lisent l'état et appellent les actions de `stores/notebook.ts` ; ils ne modifient pas l'état eux-mêmes.
- Les règles du jeu et des fiches vont dans `domain/`, testées dans `tests/`.
- Ajouter un lieu, un check ou un objet : une ligne dans `src/data/lists.ts`.
- Ajouter un bloc : une entrée dans `src/data/blocks.ts` (il apparaît dans Settings, « + Ajouter un bloc » et la recherche).
- Ajouter une fiche : une entrée dans `src/data/presets.ts`.

Le format enregistré (fiches dans les navigateurs et sur les comptes) est celui des premières versions. Il est décrit
dans `src/storage/storedFormat.ts`, seul fichier qui le lit et l'écrit. Ne change jamais un `id` de bloc, un
`storedKey` de colonne, le nom d'une fiche intégrée ou la clé d'une liste sans y prévoir la conversion.
