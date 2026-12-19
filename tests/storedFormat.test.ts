import { describe, expect, it } from "vitest";
import { readFiche, readLibrary, readSeed, writeFiche, writeLibrary, writeSeed } from "../src/storage/storedFormat";
import { createSeed } from "../src/domain/seed";
import type { SavedLibrary } from "../src/domain/types";

const emptyLibrary = (): SavedLibrary => ({ fiches: {}, customOptions: {}, hiddenPresets: [], updatedAt: 0 });

describe("format enregistré", () => {
  it("relit une bibliothèque des versions précédentes et la réécrit à l'identique", () => {
    const stored = {
      templates: { "Ma fiche": { on: ["path", "always"], players: true, rows: { always: [{ c: "Biggoron" }, { c: "Mon check", _c: 1 }] } } },
      custom: { ZONE: ["Zone perso"] },
      hidden: ["RSL"],
      tplUpdated: 42,
    };
    const library = readLibrary(stored);
    expect(library.fiches["Ma fiche"].rowsByBlock.always[1]).toEqual({ values: { check: "Mon check" }, freeText: { check: true } });
    expect(library.hiddenPresets).toEqual(["RSL"]);
    expect(writeLibrary(library)).toEqual(stored);
  });

  it("ignore les seeds que les anciennes versions gardaient avec les fiches", () => {
    const library = readLibrary({ sessions: { a: {} }, cur: "a", templates: {}, custom: {}, tplUpdated: 1 } as never);
    expect(writeLibrary(library)).toEqual({ templates: {}, custom: {}, hidden: [], tplUpdated: 1 });
  });

  it("traduit les lignes d'une seed (colonnes, texte libre, joueur, fait)", () => {
    const stored = {
      id: "s", v: 3, name: "RSL 19/12", preset: "RSL", on: ["path", "notes"], players: true, created: 1, updated: 2,
      stext: "6 med", p1: "A", p2: "B", notes: "routing",
      b: { path: [{ id: "r1", z: "Lost Woods", g: "Gohma", i1: "Slingshot", i2: "Machin", _i2: 1, pl: "J2", done: true }] },
    };
    const seed = readSeed(stored, emptyLibrary());
    expect(seed.rowsByBlock.path[0]).toEqual({
      id: "r1", done: true, player: "J2",
      values: { zone: "Lost Woods", goal: "Gohma", item1: "Slingshot", item2: "Machin" },
      freeText: { item2: true },
    });
    expect(seed.settingsSummary).toBe("6 med");
    expect(writeSeed(seed)).toEqual(stored);
  });

  it("renomme l'ancienne fiche « Perso » en « Fiche vierge »", () => {
    expect(readSeed({ id: "s", v: 3, preset: "Perso", on: [], b: {} }, emptyLibrary()).ficheName).toBe("Fiche vierge");
  });

  it("ignore les blocs inconnus", () => {
    const fiche = readFiche({ on: ["path", "bloc-disparu"], players: false, rows: { "bloc-disparu": [{}] } });
    expect(fiche.visibleBlocks).toEqual(["path"]);
    expect(writeFiche(fiche).rows).toEqual({});
  });

  it("une seed créée puis relue ne change pas", () => {
    const seed = createSeed(emptyLibrary(), "Allsanity");
    expect(readSeed(writeSeed(seed), emptyLibrary())).toEqual(seed);
  });
});
