// Types du modèle en mémoire. Les noms sont lisibles ici ; le format enregistré
// (plus compact, hérité des premières versions) est traduit dans
// src/storage/storedFormat.ts.

/** Clé d'une liste de choix (voir data/sources.ts), ex. "ZONE", "ITEM". */
export type OptionSourceKey = string;

/** Liste de choix : simple, ou par groupes [[titre du groupe, [choix…]], …]. */
export type OptionList = string[] | OptionGroup[];
export type OptionGroup = [groupLabel: string, options: string[]];

/** Type de contenu d'une colonne : une liste de choix, un nombre ou un libellé fixe. */
export type ColumnSource = OptionSourceKey | "num" | "fixed";

export interface ColumnDefinition {
  /** Nom du champ dans une ligne (en mémoire). */
  key: string;
  /** Nom du champ dans le format enregistré : ne jamais le changer. */
  storedKey: string;
  label: string;
  source: ColumnSource;
  /** Largeur relative de la colonne. */
  width: number;
}

export type SettingsGroup = "hints" | "rando" | "game";

export interface BlockDefinition {
  /** Identifiant enregistré dans les seeds et les fiches : ne jamais le changer. */
  id: string;
  title: string;
  columns: ColumnDefinition[];
  /** Nombre de lignes vides au départ. */
  startRows?: number;
  /** Le bloc prend toute la largeur. */
  fullWidth?: boolean;
  /** Lignes fixes, une par libellé, rangé dans la première colonne. */
  fixedRows?: string[];
  /** Bloc de texte libre, sans lignes. */
  isFreeText?: boolean;
  /** Colonnes qui font partie de la fiche (gardées par « Enregistrer la fiche »). */
  ficheColumns?: string[];
  /** Case à cocher dans la fenêtre Settings. */
  setting: { group: SettingsGroup; label: string };
}

export type Player = "J1" | "J2" | "J1+J2";
export const PLAYERS: Player[] = ["J1", "J2", "J1+J2"];

/** Une ligne d'un bloc dans la seed en cours. */
export interface NoteRow {
  id: string;
  done: boolean;
  player: Player | "";
  /** Valeur de chaque colonne, par clé de colonne. */
  values: Record<string, string>;
  /** Colonnes saisies en texte libre au lieu du menu. */
  freeText: Record<string, true>;
}

/** Une ligne de fiche : seulement la structure (ex. le check d'une ligne Always). */
export interface FicheRow {
  values: Record<string, string>;
  freeText: Record<string, true>;
}

/** Fiche : quels blocs afficher et leurs lignes de départ. */
export interface Fiche {
  visibleBlocks: string[];
  /** Colonne d'affichage de chaque bloc placé à la main (glisser-déposer). */
  blockColumns?: Record<string, number>;
  twoPlayers: boolean;
  rowsByBlock: Record<string, FicheRow[]>;
}

/** La seed en cours. */
export interface Seed {
  id: string;
  name: string;
  ficheName: string;
  visibleBlocks: string[];
  /** Colonne d'affichage de chaque bloc placé à la main (glisser-déposer). */
  blockColumns: Record<string, number>;
  twoPlayers: boolean;
  createdAt: number;
  updatedAt: number;
  settingsSummary: string;
  player1Name: string;
  player2Name: string;
  freeNotes: string;
  rowsByBlock: Record<string, NoteRow[]>;
}

/** Ce qui est enregistré dans le navigateur et sur le compte. */
export interface SavedLibrary {
  /** Fiches créées ou modifiées, par nom. */
  fiches: Record<string, Fiche>;
  /** Choix saisis en texte libre, ajoutés aux listes, par clé de liste. */
  customOptions: Record<OptionSourceKey, string[]>;
  /** Fiches d'origine supprimées par l'utilisateur. */
  hiddenPresets: string[];
  /** Date de la dernière modification (pour la synchronisation avec le compte). */
  updatedAt: number;
}
