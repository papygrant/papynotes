// Fiches intégrées : quels blocs elles affichent, et leurs lignes Always.
// Le nom d'une fiche est enregistré dans chaque seed (s.preset) et sert de clé
// aux fiches modifiées (S.templates) : ne renomme pas une fiche existante.

export interface PresetDefinition {
  visibleBlocks: string[];
  /** Colonne J1/J2 pour deux joueurs. */
  twoPlayers: boolean;
  /** Fiche dont on reprend les checks Always (par défaut, la fiche elle-même). */
  alwaysChecksFrom?: string;
}

export const BLANK_FICHE = "Fiche vierge";
export const DEFAULT_FICHE = "Standard";

/** Blocs présents dans toutes les fiches intégrées (sauf la fiche vierge). */
export const CORE_BLOCKS = ["path", "barren", "always", "sometimes", "notes"];

const preset = (extraBlocks: string[], twoPlayers = false, alwaysChecksFrom?: string): PresetDefinition =>
  ({ visibleBlocks: [...CORE_BLOCKS, ...extraBlocks], twoPlayers, alwaysChecksFrom });

export const PRESETS: Record<string, PresetDefinition> = {
  [BLANK_FICHE]: { visibleBlocks: [], twoPlayers: false },
  "Standard": preset(["duals", "spawns", "erd", "items", "la"]),
  "Tournoi Fr": preset(["duals", "ent"]),
  "League": preset(["duals", "ic", "spawns", "mq"]),
  "RSL": preset(["spawns", "songs", "erd", "broom", "ent", "shops", "souls"]),
  "Mix Pool": preset(["duals", "spawns", "rewards", "broom", "ent", "shops"]),
  "Coop": preset(["items", "erd", "songs", "shops", "la"], true),
  "Multi": preset(["duals", "spawns", "erd", "items", "la"], true, "Standard"),
  "Allsanity": preset(["duals", "spawns", "rewards", "broom", "ent", "shops", "keys", "souls", "oca", "silver"]),
  "Com Standard": preset(["duals", "spawns", "erd", "la"], true, "Standard"),
  "Com Tournoi Fr": preset(["duals", "ent"], true, "Tournoi Fr"),
  "Com RSL": preset(["spawns", "songs", "erd", "broom", "ent"], true, "RSL"),
  "Com Mix Pool": preset(["duals", "spawns", "rewards", "broom", "ent"], true, "Mix Pool"),
};

// Checks Always de chaque fiche intégrée (lignes de départ du bloc Always).
export const ALWAYS_CHECKS: Record<string, string[]> = {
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
