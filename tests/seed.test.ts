import { describe, expect, it } from "vitest";
import { applyFiche, createSeed, moveBlockBefore, placeBlock, renameAfterFiche, setBlockVisible } from "../src/domain/seed";
import { ficheFromSeed, listFicheNames } from "../src/domain/fiche";
import { addCustomOption, optionsFor } from "../src/domain/options";
import { searchSeed } from "../src/domain/search";
import { ALWAYS_CHECKS, PRESETS } from "../src/data/presets";
import type { SavedLibrary } from "../src/domain/types";

const emptyLibrary = (): SavedLibrary => ({ fiches: {}, customOptions: {}, hiddenPresets: [], updatedAt: 0 });

describe("seed", () => {
  it("part de la fiche : blocs, lignes Always, lignes de départ et lignes fixes", () => {
    const seed = createSeed(emptyLibrary(), "Standard");
    expect(seed.visibleBlocks).toEqual(PRESETS.Standard.visibleBlocks);
    expect(seed.rowsByBlock.always.map(row => row.values.check)).toEqual(ALWAYS_CHECKS.Standard);
    expect(seed.rowsByBlock.path).toHaveLength(3);
    expect(seed.rowsByBlock.spawns.map(row => row.values.spawn)).toEqual(["Spawn enfant", "Spawn adulte"]);
    expect(seed.rowsByBlock.notes).toBeUndefined();
  });

  it("garde les réponses d'un bloc quand on change de fiche", () => {
    const library = emptyLibrary(), seed = createSeed(library, "Standard");
    seed.rowsByBlock.always[0].values.item = "Megaton Hammer";
    applyFiche(seed, library, "RSL");
    expect(seed.rowsByBlock.always[0].values.item).toBe("Megaton Hammer");
  });

  it("remplace les lignes Always sans réponse quand on change de fiche", () => {
    const library = emptyLibrary(), seed = createSeed(library, "Standard");
    applyFiche(seed, library, "Mix Pool");
    expect(seed.rowsByBlock.always.map(row => row.values.check)).toEqual(ALWAYS_CHECKS["Mix Pool"]);
  });

  it("ajoute un bloc à la fin et garde la place d'un bloc déjà affiché", () => {
    const seed = createSeed(emptyLibrary(), "Fiche vierge");
    setBlockVisible(seed, "shops", true);
    setBlockVisible(seed, "path", true);
    expect(seed.visibleBlocks).toEqual(["shops", "path"]);
    setBlockVisible(seed, "path", false);
    expect(seed.visibleBlocks).toEqual(["shops"]);
  });

  it("déplace un bloc par glisser-déposer", () => {
    const seed = createSeed(emptyLibrary(), "Fiche vierge");
    for (const id of ["path", "barren", "always", "shops"]) setBlockVisible(seed, id, true);
    setBlockVisible(seed, "barren", true);
    expect(seed.visibleBlocks).toEqual(["path", "barren", "always", "shops"]);
    moveBlockBefore(seed, "shops", "barren");
    expect(seed.visibleBlocks).toEqual(["path", "shops", "barren", "always"]);
    moveBlockBefore(seed, "path", "always");
    expect(seed.visibleBlocks).toEqual(["shops", "barren", "always", "path"]);
  });

  it("garde la colonne des blocs placés à la main, et la fiche la retient", () => {
    const library = emptyLibrary();
    const seed = createSeed(library, "Fiche vierge");
    for (const id of ["barren", "always", "shops"]) setBlockVisible(seed, id, true);
    placeBlock(seed, "shops", 0, "barren", { barren: 0, always: 1, shops: 2 });
    expect(seed.blockColumns).toEqual({ barren: 0, always: 1, shops: 0 });
    expect(seed.visibleBlocks).toEqual(["shops", "barren", "always"]);
    placeBlock(seed, "barren", 2, null, seed.blockColumns);
    expect(seed.blockColumns.barren).toBe(2);
    library.fiches["Ma fiche"] = ficheFromSeed(seed);
    const again = createSeed(library, "Ma fiche");
    expect(again.blockColumns).toEqual({ barren: 2, always: 1, shops: 0 });
    expect(again.visibleBlocks).toEqual(seed.visibleBlocks);
  });

  it("renomme la seed avec sa fiche seulement si elle porte le nom par défaut", () => {
    const seed = createSeed(emptyLibrary(), "Standard");
    renameAfterFiche(seed, "RSL");
    expect(seed.name).toMatch(/^RSL \d\d\/\d\d$/);
    seed.name = "Ma course";
    renameAfterFiche(seed, "Coop");
    expect(seed.name).toBe("Ma course");
  });
});

describe("fiches", () => {
  it("garde la structure mais pas les réponses", () => {
    const seed = createSeed(emptyLibrary(), "Standard");
    seed.rowsByBlock.always[0].values.item = "Megaton Hammer";
    seed.rowsByBlock.path[0].values.zone = "Lost Woods";
    const fiche = ficheFromSeed(seed);
    expect(fiche.rowsByBlock.always[0]).toEqual({ values: { check: "House of Skulltula 30" }, freeText: {} });
    expect(fiche.rowsByBlock.path[0]).toEqual({ values: {}, freeText: {} });
    expect(fiche.rowsByBlock.notes).toBeUndefined();
  });

  it("liste les fiches d'origine non supprimées puis celles de l'utilisateur", () => {
    const library = emptyLibrary();
    library.fiches = { "Zèbre": ficheFromSeed(createSeed(library, "Standard")), Alpha: ficheFromSeed(createSeed(library, "Standard")), Standard: ficheFromSeed(createSeed(library, "RSL")) };
    library.hiddenPresets = ["RSL"];
    const names = listFicheNames(library);
    expect(names).not.toContain("RSL");
    expect(names.slice(-2)).toEqual(["Alpha", "Zèbre"]);
    expect(names.filter(name => name === "Standard")).toHaveLength(1);
  });
});

describe("listes et recherche", () => {
  it("ajoute une saisie libre une seule fois", () => {
    const library = emptyLibrary();
    expect(addCustomOption(library, "ZONE", " Zone perso ")).toBe(true);
    expect(addCustomOption(library, "ZONE", "Zone perso")).toBe(false);
    expect(addCustomOption(library, "ZONE", "Kokiri Forest")).toBe(false);
    expect(addCustomOption(library, "num", "4")).toBe(false);
    expect(optionsFor("ZONE", library.customOptions)).toContain("Zone perso");
    // les lieux reprennent les zones et les checks saisis
    expect(optionsFor("LOC", library.customOptions)[0]).toEqual(["Zones", expect.arrayContaining(["Zone perso"])]);
  });

  it("trouve les notes et ignore les lignes fixes vides", () => {
    const seed = createSeed(emptyLibrary(), "Standard");
    seed.rowsByBlock.path[0].values = { zone: "Lost Woods", item1: "Slingshot" };
    seed.rowsByBlock.path[0].player = "J1";
    seed.freeNotes = "aller à lost woods";
    expect(searchSeed(seed, "lost").map(result => result.label)).toEqual(["Path of Hero : Lost Woods → Slingshot (J1)", "Notes libres"]);
    expect(searchSeed(seed, "spawn")).toEqual([]);
    expect(searchSeed(seed, "  ")).toEqual([]);
  });
});
