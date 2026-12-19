// Définition des blocs de notes. Pour ajouter un bloc, ajoute une entrée ici :
// il apparaît dans « + Ajouter un bloc… », dans la fenêtre Settings (toggle)
// et dans la recherche, sans autre changement.
//
// id      clé enregistrée dans les seeds (s.on, s.b[id]) : ne pas la changer
// title   titre affiché
// cols    colonnes : f = champ enregistré dans la ligne (ne pas le changer),
//         label = en-tête, src = source du menu (clé de SOURCES, "num" pour un
//         nombre, "fixed" pour un libellé fixe), w = largeur relative
// start   nombre de lignes vides au départ
// wide    le bloc prend toute la largeur
// fixed   lignes fixes (une par libellé, dans le champ k)
// text    bloc de texte libre (pas de lignes)
// struct  champs qui font partie de la fiche (gardés par « Enregistrer la fiche »)
// toggle  [groupe de la fenêtre Settings, libellé de la case à cocher]

const col = (f, label, src, w) => ({ f, label, src, w });

export const BLOCKS = [
  { id: "path", title: "Path / Way of the Hero", wide: 1, start: 3,
    cols: [col("z", "Zone", "ZONE", 1.4), col("g", "Boss", "GOAL", 1), col("i1", "Item 1", "ITEM", 1), col("i2", "Item 2", "ITEM", 1), col("i3", "Item 3", "ITEM", 1)],
    toggle: ["hints", "Path / Way of the Hero"] },
  { id: "barren", title: "Barren", start: 2,
    cols: [col("z", "Zone", "ZONE", 1)],
    toggle: ["hints", "Barren (Foolish)"] },
  { id: "always", title: "Always", start: 2, struct: ["c"],
    cols: [col("c", "Check", "CHK", 1.2), col("i", "Item", "ITEM", 1)],
    toggle: ["hints", "Always"] },
  { id: "sometimes", title: "Sometimes", start: 2,
    cols: [col("c", "Check", "CHK", 1.2), col("i", "Item", "ITEM", 1)],
    toggle: ["hints", "Sometimes"] },
  { id: "duals", title: "Duals", start: 1, struct: ["d"],
    cols: [col("d", "Dual", "DUAL", 1.4), col("i1", "Item 1", "ITEM", 1), col("i2", "Item 2", "ITEM", 1)],
    toggle: ["hints", "Duals"] },
  { id: "ic", title: "Important checks", start: 2,
    cols: [col("z", "Zone", "ZONE", 1.4), col("n", "Nombre", "num", .5)],
    toggle: ["hints", "Important checks (League)"] },
  { id: "spawns", title: "Spawns", fixed: ["Spawn enfant", "Spawn adulte"], struct: ["k"],
    cols: [col("k", "", "fixed", 1), col("z", "Lieu", "DEST", 1.4)],
    toggle: ["rando", "Spawns aléatoires"] },
  { id: "la", title: "Light Arrows", start: 1,
    cols: [col("z", "Lieu", "LOC", 1)],
    toggle: ["hints", "Indice des Light Arrows"] },
  { id: "items", title: "Objets → lieu", start: 2, struct: ["i"],
    cols: [col("i", "Objet", "ITEM", 1), col("z", "Lieu", "LOC", 1.4)],
    toggle: ["game", "Suivi des objets trouvés"] },
  { id: "songs", title: "Chants", start: 2, struct: ["s"],
    cols: [col("s", "Chant", "SONG", 1), col("z", "Lieu", "LOC", 1.4)],
    toggle: ["rando", "Chants mélangés"] },
  { id: "rewards", title: "Récompenses", start: 2, struct: ["r"],
    cols: [col("r", "Récompense", "REWARD", 1), col("z", "Lieu", "LOC", 1.4)],
    toggle: ["rando", "Récompenses de donjons mélangées"] },
  { id: "erd", title: "ER donjons", start: 2, struct: ["a"],
    cols: [col("a", "Dans", "DUNG", 1), col("b", "C'est", "DUNG", 1)],
    toggle: ["rando", "ER donjons"] },
  { id: "mq", title: "Donjons MQ", start: 1, struct: ["a"],
    cols: [col("a", "Donjon", "DUNG", 1), col("b", "Version", "MQ", .6)],
    toggle: ["rando", "Donjons MQ"] },
  { id: "broom", title: "Salles de boss", start: 2, struct: ["a"],
    cols: [col("a", "Salle", "BROOM", 1), col("b", "Boss", "BOSS", 1)],
    toggle: ["rando", "Salles de boss mélangées"] },
  { id: "ent", title: "Entrées", start: 3, struct: ["a"],
    cols: [col("a", "Entrée", "ENTRY", 1.2), col("b", "Mène à", "DEST", 1)],
    toggle: ["rando", "Entrées mélangées (Mix Pool, intérieurs, grottes)"] },
  { id: "shops", title: "Shops", start: 2, struct: ["a"],
    cols: [col("a", "Shop", "SHOP", 1), col("i", "Objet", "ITEM", 1), col("p", "Prix", "num", .45)],
    toggle: ["rando", "Shopsanity"] },
  { id: "keys", title: "Clés", start: 2, struct: ["a"],
    cols: [col("a", "Clé", "KEY", 1.2), col("z", "Lieu", "LOC", 1.2)],
    toggle: ["rando", "Keysanity / trousseaux"] },
  { id: "souls", title: "Âmes", start: 2, struct: ["a"],
    cols: [col("a", "Âme", "SOUL", 1.2), col("z", "Lieu", "LOC", 1.2)],
    toggle: ["rando", "Âmes d'ennemis"] },
  { id: "oca", title: "Notes d'ocarina", start: 1, struct: ["a"],
    cols: [col("a", "Note", "OCA", 1), col("z", "Lieu", "LOC", 1.4)],
    toggle: ["rando", "Notes d'ocarina"] },
  { id: "silver", title: "Rubis d'argent", start: 1, struct: ["a"],
    cols: [col("a", "Rubis", "SILVER", 1.2), col("z", "Lieu", "LOC", 1.2)],
    toggle: ["rando", "Rubis d'argent"] },
  { id: "notes", title: "Notes libres", text: 1, cols: [],
    toggle: ["game", "Notes libres"] },
];

export const BLOCK = Object.fromEntries(BLOCKS.map(b => [b.id, b]));

// Groupes de la fenêtre Settings (id de l'élément HTML qui les reçoit)
const GROUP_BOX = { hints: "tgHints", rando: "tgRando", game: "tgGame" };
// cases qui ne sont pas des blocs ; before = placée avant ce bloc
const EXTRA_TOGGLES = [{ id: "players", group: "game", label: "Deux joueurs (Com, Coop, Multi)", before: "notes" }];

// [[id de l'élément HTML, [[id, libellé], …]], …]
export const SETTINGS = Object.entries(GROUP_BOX).map(([group, box]) => {
  const items = BLOCKS.filter(b => b.toggle?.[0] === group).map(b => [b.id, b.toggle[1]]);
  for (const x of EXTRA_TOGGLES.filter(x => x.group === group)) {
    const i = items.findIndex(([id]) => id === x.before);
    items.splice(i < 0 ? items.length : i, 0, [x.id, x.label]);
  }
  return [box, items];
});
