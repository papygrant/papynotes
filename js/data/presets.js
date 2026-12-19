// Fiches intégrées : quels blocs elles affichent, et leurs lignes Always.
// Le nom d'une fiche est enregistré dans chaque seed (s.preset) et sert de clé
// aux fiches modifiées (S.templates) : ne renomme pas une fiche existante.

// Blocs présents dans toutes les fiches intégrées (sauf la fiche vierge)
export const CORE = ["path", "barren", "always", "sometimes", "notes"];

// on : blocs affichés en plus de CORE ; players : colonne J1/J2 ;
// always : fiche dont on reprend les checks Always (par défaut, la fiche elle-même)
const preset = (on, players = 0, always) => ({ on: [...CORE, ...on], p: players, a: always });

export const PRESETS = {
  "Fiche vierge": { on: [], p: 0 },
  "Standard": preset(["duals", "spawns", "erd", "items", "la"]),
  "Tournoi Fr": preset(["duals", "ent"]),
  "League": preset(["duals", "ic", "spawns", "mq"]),
  "RSL": preset(["spawns", "songs", "erd", "broom", "ent", "shops", "souls"]),
  "Mix Pool": preset(["duals", "spawns", "rewards", "broom", "ent", "shops"]),
  "Coop": preset(["items", "erd", "songs", "shops", "la"], 1),
  "Multi": preset(["duals", "spawns", "erd", "items", "la"], 1, "Standard"),
  "Allsanity": preset(["duals", "spawns", "rewards", "broom", "ent", "shops", "keys", "souls", "oca", "silver"]),
  "Com Standard": preset(["duals", "spawns", "erd", "la"], 1, "Standard"),
  "Com Tournoi Fr": preset(["duals", "ent"], 1, "Tournoi Fr"),
  "Com RSL": preset(["spawns", "songs", "erd", "broom", "ent"], 1, "RSL"),
  "Com Mix Pool": preset(["duals", "spawns", "rewards", "broom", "ent"], 1, "Mix Pool"),
};

// Checks Always de chaque fiche intégrée (lignes de départ du bloc Always).
export const ALWAYS = {
  "Standard": [
    "House of Skulltula 30",
    "House of Skulltula 40",
    "House of Skulltula 50",
    "Biggoron",
    "Frogs Ocarina Game",
    "Deku Theater Skull Mask",
    "Ocarina of Time",
    "Sheik in Kakariko",
  ],
  "Tournoi Fr": [
    "House of Skulltula 10",
    "House of Skulltula 20",
    "House of Skulltula 30",
    "House of Skulltula 40",
    "House of Skulltula 50",
    "Biggoron",
    "Frogs Ocarina Game",
    "Sheik in Kakariko",
    "Ocarina of Time",
  ],
  "RSL": [
    "House of Skulltula 30",
    "House of Skulltula 40",
    "House of Skulltula 50",
    "Biggoron",
    "Frogs Ocarina Game",
    "Deku Theater Skull Mask",
    "Ocarina of Time",
    "Sheik in Kakariko",
  ],
  "Mix Pool": [
    "Biggoron",
    "Frogs Ocarina Game",
    "Deku Theater Skull Mask",
    "Deku Theater Mask of Truth",
    "House of Skulltula 20",
    "Link's House Cow",
  ],
  "Coop": [
    "House of Skulltula 30",
    "Biggoron",
    "Death Mountain Crater Deku Scrub",
    "Frogs Ocarina Game",
    "Deku Theater Skull Mask",
    "Ocarina of Time",
    "Sheik in Kakariko",
  ],
  "League": [
    "House of Skulltula 30",
    "House of Skulltula 40",
    "House of Skulltula 50",
    "Frogs Ocarina Game",
    "Deku Theater Skull Mask",
    "Biggoron",
    "Ocarina of Time",
    "Sheik in Kakariko",
  ],
  "Allsanity": [
    "House of Skulltula 20",
    "House of Skulltula 30",
    "Death Mountain Crater Deku Scrub",
    "Frogs Ocarina Game",
    "Deku Theater Skull Mask",
    "Ocarina of Time",
    "Sheik in Kakariko",
    "Link's House Cow",
  ],
};
