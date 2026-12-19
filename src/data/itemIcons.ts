// Icônes des objets.
// 1. Sprites de l'utilisateur : public/icons/<nom-en-minuscules-avec-tirets>.png
//    (ex. "Biggoron's Sword" -> icons/biggoron-s-sword.png). Pour en ajouter
//    un, dépose le PNG dans public/icons/ et ajoute le nom de l'objet dans ITEMS_WITH_SPRITE.
// 2. Sinon, pictogramme SVG : forme de PICTOGRAM_SHAPES + couleur, dans ITEM_PICTOGRAMS.
import { SONGS } from "./lists";

export const ITEMS_WITH_SPRITE = new Set<string>([
  "Biggoron's Sword",
  "Big Poe",
  "Boss Key",
  "Bolero of Fire",
  "Bomb Bag",
  "Boomerang",
  "Bottle",
  "Fairy Bow",
  "Claim Check",
  "Compass",
  "Deku Shield",
  "Din's Fire",
  "Epona's Song",
  "Fire Arrows",
  "Farore's Wind",
  "Progressive Strength",
  "Goron Tunic",
  "Eyedrops",
  "Megaton Hammer",
  "Hover Boots",
  "Progressive Hookshot",
  "Hylian Shield",
  "Ice Arrows",
  "Iron Boots",
  "Small Key",
  "Kokiri Sword",
  "Light Arrows",
  "Lens of Truth",
  "Magic Meter",
  "Map",
  "Minuet of Forest",
  "Mirror Shield",
  "Nocturne of Shadow",
  "Ocarina",
  "Prelude of Light",
  "Prescription",
  "Requiem of Spirit",
  "Ruto's Letter",
  "Saria's Song",
  "Progressive Scale",
  "Serenade of Water",
  "Bombchus",
  "Slingshot",
  "Song of Storms",
  "Song of Time",
  "Sun's Song",
  "Progressive Wallet",
  "Nothing (junk)",
  "Zelda's Lullaby",
  "Zora Tunic",
  "Blue Fire Arrows",
  "Bombchu Bag",
  "Broken Goron's Sword",
  "Cojiro",
  "Double Defense",
  "Eyeball Frog",
  "Gerudo Membership Card",
  "Giant's Knife",
  "Heart Container",
  "Magic Beans",
  "Nayru's Love",
  "Odd Mushroom",
  "Odd Potion",
  "Piece of Heart",
  "Triforce Piece",
  "Pocket Egg",
  "Poacher's Saw",
  "Stone of Agony",
  "Gold Skulltula Token",
  "Weird Egg",
  "Zelda's Letter",
  "Key Ring (Forest Temple)",
  "Key Ring (Fire Temple)",
  "Key Ring (Water Temple)",
  "Key Ring (Shadow Temple)",
  "Key Ring (Spirit Temple)",
  "Key Ring (Gerudo Training Ground)",
  "Key Ring (Bottom of the Well)",
  "Key Ring (Ganon's Castle)",
  "Key Ring and Boss Key (Forest Temple)",
  "Key Ring and Boss Key (Fire Temple)",
  "Key Ring and Boss Key (Water Temple)",
  "Key Ring and Boss Key (Shadow Temple)",
  "Key Ring and Boss Key (Spirit Temple)",
  "Small Key (Treasure Chest Game)",
  "Small Key (Forest Temple)",
  "Small Key (Fire Temple)",
  "Small Key (Water Temple)",
  "Small Key (Shadow Temple)",
  "Small Key (Spirit Temple)",
  "Small Key (Gerudo Training Ground)",
  "Small Key (Bottom of the Well)",
  "Small Key (Ganon's Castle)",
  "Small Key (Thieves' Hideout)",
  "Boss Key (Forest Temple)",
  "Boss Key (Fire Temple)",
  "Boss Key (Water Temple)",
  "Boss Key (Shadow Temple)",
  "Boss Key (Spirit Temple)",
  "Boss Key (Ganon's Castle)",
  "Gohma Soul",
  "King Dodongo Soul",
  "Barinade Soul",
  "Phantom Ganon Soul",
  "Volvagia Soul",
  "Morpha Soul",
  "Bongo Bongo Soul",
  "Twinrova Soul",
  "Ocarina A Button",
  "Ocarina C Up",
  "Ocarina C Down",
  "Ocarina C Left",
  "Ocarina C Right",
  "Silver Rupee (Shadow Temple Shortcut)",
  "Silver Rupee (Shadow Temple Huge Pit)",
  "Silver Rupee (Shadow Temple Invisible Spikes)",
  "Silver Rupee (Spirit Temple Child Torches)",
  "Silver Rupee (Spirit Temple Sun Block)",
  "Silver Rupee (Spirit Temple Adult Boulders)",
  "Silver Rupee (Bottom of the Well Basement)",
  "Silver Rupee (Ice Cavern Spinning Scythe)",
  "Silver Rupee (Ice Cavern Push Block)",
  "Silver Rupee (Gerudo Training Ground Slopes)",
  "Silver Rupee (Gerudo Training Ground Lava)",
  "Silver Rupee (Gerudo Training Ground Water)",
  "Silver Rupee (Ganon's Castle Forest Trial)",
  "Silver Rupee (Ganon's Castle Fire Trial)",
  "Silver Rupee (Ganon's Castle Spirit Trial)",
  "Silver Rupee (Ganon's Castle Light Trial)",
  "Keaton Mask",
  "Skull Mask",
  "Spooky Mask",
  "Bunny Hood",
  "Gerudo Mask",
  "Goron Mask",
  "Zora Mask",
  "Mask of Truth",
]);

// Buts des Paths (boss et autres) : ils prennent le sprite d'un objet
export const ICON_ALIASES: Record<string, string> = {
  "Gohma": "Gohma Soul", "King Dodongo": "King Dodongo Soul", "Barinade": "Barinade Soul", "Phantom Ganon": "Phantom Ganon Soul",
  "Volvagia": "Volvagia Soul", "Morpha": "Morpha Soul", "Bongo Bongo": "Bongo Bongo Soul", "Twinrova": "Twinrova Soul",
  "Way of the Hero": "Kokiri Sword", "Ganon": "Boss Key (Ganon's Castle)", "Time": "Song of Time", "Skulls": "Gold Skulltula Token",
  "Key": "Small Key", "Gold": "Triforce Piece", "Hearts": "Heart Container", "Evil's Bane": "Light Arrows",
};

/** Adresse du sprite d'un objet, ou null s'il n'en a pas. */
export function spriteUrl(name: string): string | null {
  const itemName = ICON_ALIASES[name] || name;
  if (!ITEMS_WITH_SPRITE.has(itemName)) return null;
  const fileName = itemName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return import.meta.env.BASE_URL + "icons/" + fileName + ".png";
}

// Pictogrammes originaux (24x24). Chaque forme prend une couleur.
type ShapeDrawer = (color: string, option?: string | number) => string;

export const PICTOGRAM_SHAPES: Record<string, ShapeDrawer> = {
  x: color => `<path d="M6 6l12 12M18 6L6 18" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`,
  sword: (color, isBig) => `<path d="M${isBig?19:17} ${isBig?3:5}L8 14l2 2L${isBig?21:19} ${isBig?5:7}z" fill="${color}" stroke="#fff3" /><path d="M6 12l6 6M5 19l3-3" stroke="#a5723a" stroke-width="2.4" stroke-linecap="round"/>`,
  sling: color => `<path d="M12 21v-8M12 13L6 4M12 13l6-9" stroke="#a5723a" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M6 4q6 6 12 0" stroke="${color}" stroke-width="1.6" fill="none"/>`,
  bow: color => `<path d="M7 3q12 9 0 18" stroke="#a5723a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M7 3v18" stroke="#ddd" stroke-width="1"/><path d="M4 12h16l-3-2.5M20 12l-3 2.5" stroke="${color}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  boom: color => `<path d="M4 18L12 4l8 14-3 1-5-9-5 9z" fill="${color}" stroke="#0004"/>`,
  bomb: color => `<circle cx="11" cy="14" r="7" fill="${color}"/><circle cx="8.5" cy="11.5" r="2" fill="#fff5"/><path d="M15 8l3-3" stroke="#a5723a" stroke-width="2"/><circle cx="19" cy="4" r="1.8" fill="#f6b21b"/>`,
  chu: color => `<ellipse cx="12" cy="13" rx="8" ry="6" fill="${color}"/><circle cx="7" cy="20" r="2" fill="#444"/><circle cx="17" cy="20" r="2" fill="#444"/><path d="M20 12q3-4 0-7" stroke="${color}" stroke-width="2" fill="none"/><circle cx="9" cy="11" r="1.4" fill="#fff"/>`,
  hook: color => `<path d="M5 19l9-9" stroke="#999" stroke-width="2" stroke-dasharray="2 1.5"/><path d="M13 11l5-5m0 0l-1 4m1-4l-4 1" stroke="${color}" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="3" y="16" width="6" height="6" rx="1.5" fill="${color}"/>`,
  hammer: color => `<rect x="4" y="3" width="16" height="7" rx="2" fill="${color}"/><rect x="10.5" y="10" width="3" height="12" rx="1" fill="#a5723a"/>`,
  lens: color => `<circle cx="10" cy="10" r="6" fill="${color}" fill-opacity=".35" stroke="${color}" stroke-width="2.4"/><path d="M14.5 14.5L20 20" stroke="#a5723a" stroke-width="3" stroke-linecap="round"/>`,
  flame: color => `<path d="M12 2c2 5 7 7 7 13a7 7 0 01-14 0c0-4 3-5 3-9 2 2 2 4 2 4s3-3 2-8z" fill="${color}"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-2 2-2 3-5z" fill="#fff6"/>`,
  wind: color => `<path d="M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3M3 19h7" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  gem: color => `<path d="M12 2l8 8-8 12-8-12z" fill="${color}"/><path d="M12 2l3 8-3 12-3-12z" fill="#fff4"/>`,
  arrow: color => `<path d="M4 20L18 6" stroke="#a5723a" stroke-width="2.2" stroke-linecap="round"/><path d="M20 4l-7 2 5 5z" fill="${color}"/><path d="M4 20l1-4M4 20l4-1" stroke="${color}" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="6" r="4" fill="${color}" fill-opacity=".35"/>`,
  bottle: color => `<path d="M9 2h6v3l3 4v11a2 2 0 01-2 2H8a2 2 0 01-2-2V9l3-4z" fill="${color}" fill-opacity=".35" stroke="#ddd" stroke-width="1.6"/><rect x="8.5" y="1" width="7" height="3" rx="1" fill="#a5723a"/>`,
  letter: color => `<rect x="3" y="6" width="18" height="13" rx="1.5" fill="#eee"/><path d="M3 7l9 6 9-6" stroke="${color}" stroke-width="2" fill="none"/><circle cx="12" cy="13" r="2" fill="${color}"/>`,
  ghost: color => `<path d="M5 21V11a7 7 0 0114 0v10l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2z" fill="${color}"/><circle cx="9.5" cy="11" r="1.6" fill="#111"/><circle cx="14.5" cy="11" r="1.6" fill="#111"/>`,
  fist: color => `<rect x="5" y="9" width="14" height="10" rx="3" fill="${color}"/><path d="M8 9V6M11 9V5M14 9V5M17 9V6" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/><rect x="7" y="18" width="10" height="4" rx="1" fill="#0005"/>`,
  scale: color => `<path d="M12 2c5 4 7 9 4 15-1 2-3 4-4 5-1-1-3-3-4-5-3-6-1-11 4-15z" fill="${color}"/><path d="M12 6v13" stroke="#fff6" stroke-width="1.4"/>`,
  wallet: color => `<path d="M5 9h14l-1 12H6z" fill="${color}"/><path d="M8 9q4-7 8 0" stroke="${color}" stroke-width="2" fill="none"/><path d="M9 4h6" stroke="#a5723a" stroke-width="2"/>`,
  jar: color => `<path d="M8 3h8v3q4 3 4 8 0 7-8 7t-8-7q0-5 4-8z" fill="${color}"/><rect x="7" y="2" width="10" height="3" rx="1" fill="#a5723a"/>`,
  heart: color => `<path d="M12 21l-8-8a5 5 0 017-7l1 1 1-1a5 5 0 017 7z" fill="${color}" stroke="#fff" stroke-width="1.6"/>`,
  shield: (color, rimColor) => `<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="${color}" stroke="${rimColor||"#0005"}" stroke-width="1.6"/><path d="M12 7l3 5h-6z" fill="${rimColor||"#fff5"}"/>`,
  tunic: color => `<path d="M8 3l-5 4 3 4 2-2v12h8V9l2 2 3-4-5-4q-2 2-4 0-2 2-4 0z" fill="${color}"/>`,
  boots: color => `<path d="M7 3h7v11l6 3v4H5V14z" fill="${color}" stroke="#0005"/>`,
  stone: color => `<path d="M8 2h8l5 6v8l-5 6H8l-5-6V8z" fill="${color}"/><circle cx="12" cy="12" r="3" fill="#0004"/>`,
  ocarina: color => `<ellipse cx="12" cy="13" rx="9" ry="6" fill="${color}"/><path d="M19 10l3-3" stroke="${color}" stroke-width="3" stroke-linecap="round"/><circle cx="9" cy="12" r="1.2" fill="#0007"/><circle cx="13" cy="11" r="1.2" fill="#0007"/><circle cx="11" cy="15" r="1.2" fill="#0007"/>`,
  egg: color => `<path d="M12 2c5 0 8 9 8 13a8 8 0 01-16 0c0-4 3-13 8-13z" fill="${color}"/><circle cx="9" cy="10" r="1.5" fill="#0003"/><circle cx="14" cy="15" r="2" fill="#0003"/>`,
  ticket: color => `<path d="M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z" fill="${color}"/><path d="M14 7v10" stroke="#0005" stroke-dasharray="1.5 1.5"/>`,
  paper: color => `<path d="M6 2h9l4 4v16H6z" fill="#eee"/><path d="M9 10h7M9 14h7M9 18h5" stroke="${color}" stroke-width="1.6"/>`,
  drop: color => `<path d="M12 2c4 6 7 9 7 13a7 7 0 01-14 0c0-4 3-7 7-13z" fill="${color}"/><path d="M9 15a3 3 0 003 3" stroke="#fff8" stroke-width="1.6" fill="none"/>`,
  box: color => `<path d="M3 8l9-4 9 4v10l-9 4-9-4z" fill="${color}"/><path d="M3 8l9 4 9-4M12 12v10" stroke="#0005" stroke-width="1.4" fill="none"/>`,
  token: color => `<circle cx="12" cy="12" r="9" fill="${color}"/><path d="M12 5l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" fill="#0004"/>`,
  key: color => `<circle cx="7" cy="8" r="4.5" fill="none" stroke="${color}" stroke-width="2.6"/><path d="M10 11l10 10M16 17l3-3M18 19l2-2" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`,
  bkey: color => `<path d="M4 4h8v8H4z" fill="${color}"/><circle cx="8" cy="8" r="2" fill="#0006"/><path d="M11 11l9 9M15 15l3-3M18 18l2-2" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>`,
  map: color => `<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z" fill="${color}"/><path d="M9 3v16M15 5v16" stroke="#0004"/>`,
  compass: color => `<circle cx="12" cy="12" r="9" fill="${color}" stroke="#ddd" stroke-width="1.6"/><path d="M12 4l3 8h-6z" fill="#d0434c"/><path d="M12 20l-3-8h6z" fill="#eee"/>`,
  note: color => `<path d="M9 18V5l11-2v12" stroke="${color}" stroke-width="2.6" fill="none"/><circle cx="6.5" cy="18" r="3.5" fill="${color}"/><circle cx="17.5" cy="15" r="3.5" fill="${color}"/>`,
  warp: color => `<circle cx="12" cy="12" r="10" fill="${color}" fill-opacity=".25"/><path d="M10 17V6l7-1.5v10" stroke="${color}" stroke-width="2.4" fill="none"/><circle cx="8" cy="17" r="3" fill="${color}"/><circle cx="15" cy="14.5" r="3" fill="${color}"/>`,
  rainbow: () => `<path d="M2 18a10 10 0 0120 0" stroke="#e0532f" stroke-width="2.4" fill="none"/><path d="M5 18a7 7 0 0114 0" stroke="#f3e06b" stroke-width="2.4" fill="none"/><path d="M8 18a4 4 0 018 0" stroke="#4fa3e8" stroke-width="2.4" fill="none"/>`,
  tower: color => `<path d="M7 22V9h10v13z" fill="${color}"/><path d="M6 9V4h2.5v2h2V4h3v2h2V4H18v5z" fill="${color}"/><rect x="10.5" y="13" width="3" height="5" rx="1.5" fill="#0006"/>`,
  medal: color => `<circle cx="12" cy="13" r="8" fill="${color}" stroke="#e2b93b" stroke-width="2"/><path d="M8 2l4 4 4-4" stroke="#e2b93b" stroke-width="2" fill="none"/>`,
};

// nom de l'objet -> [forme, couleur, option de la forme]
export const ITEM_PICTOGRAMS: Record<string, [shape: string, color: string, option?: string | number]> = {
 "Rainbow Bridge":["rainbow",""],"Tower":["tower","#8a7f9e"],
 "Nothing (junk)":["x","#9a9ca8"],"Kokiri Sword":["sword","#cfd3da"],"Biggoron's Sword":["sword","#8fc3ff",1],"Slingshot":["sling","#d9b37c"],"Fairy Bow":["bow","#e2b93b"],"Boomerang":["boom","#4f8fe0"],"Bomb Bag":["bomb","#3a63c9"],"Bombchus":["chu","#c84a4a"],"Progressive Hookshot":["hook","#c9ccd4"],"Megaton Hammer":["hammer","#8a8fa0"],"Lens of Truth":["lens","#c86bd0"],
 "Din's Fire":["flame","#e0532f"],"Farore's Wind":["wind","#4ec07a"],"Nayru's Love":["gem","#4fa3e8"],"Fire Arrows":["arrow","#e0532f"],"Ice Arrows":["arrow","#6fc6f0"],"Light Arrows":["arrow","#f3e06b"],"Blue Fire Arrows":["arrow","#3fa9ff"],
 "Bottle":["bottle","#7fc4e8"],"Ruto's Letter":["letter","#3e7fd0"],"Big Poe":["ghost","#9a7be0"],"Progressive Strength":["fist","#b88a4a"],"Progressive Scale":["scale","#c9ccd4"],"Progressive Wallet":["wallet","#5dbb63"],"Magic Meter":["jar","#4ec07a"],"Double Defense":["heart","#e0435a"],
 "Deku Shield":["shield","#a5723a"],"Hylian Shield":["shield","#3e6fd0","#c9ccd4"],"Mirror Shield":["shield","#d0434c","#e2b93b"],"Goron Tunic":["tunic","#d0434c"],"Zora Tunic":["tunic","#3e7fd0"],"Iron Boots":["boots","#7d828f"],"Hover Boots":["boots","#e2b93b"],"Stone of Agony":["stone","#8a8fa0"],"Ocarina":["ocarina","#4f8fe0"],
 "Zelda's Letter":["letter","#c86bd0"],"Weird Egg":["egg","#f0e2c0"],"Pocket Egg":["egg","#e8c9a0"],"Claim Check":["ticket","#e2b93b"],"Prescription":["paper","#d0434c"],"Eyedrops":["drop","#6fc6f0"],"Adult Trade Item":["box","#b88a4a"],"Child Trade Item":["box","#d9b37c"],
 "Gold Skulltula Token":["token","#e2b93b"],"Small Key":["key","#c9ccd4"],"Boss Key":["bkey","#e2b93b"],"Map":["map","#d9b37c"],"Compass":["compass","#3a3d48"],
 "Zelda's Lullaby":["note","#c86bd0"],"Saria's Song":["note","#4ec07a"],"Epona's Song":["note","#e8913a"],"Song of Time":["note","#4fa3e8"],"Sun's Song":["note","#f3e06b"],"Song of Storms":["note","#9aa0b0"],
 "Minuet of Forest":["warp","#4ec07a"],"Bolero of Fire":["warp","#e0532f"],"Serenade of Water":["warp","#4fa3e8"],"Nocturne of Shadow":["warp","#a77be0"],"Requiem of Spirit":["warp","#e8913a"],"Prelude of Light":["warp","#f3e06b"]};

/** Contenu SVG (24x24) du pictogramme d'un objet, ou null s'il n'en a pas. */
export function pictogramSvg(itemName: string): string | null {
  const pictogram = ITEM_PICTOGRAMS[itemName];
  if (!pictogram) return null;
  const [shape, color, option] = pictogram;
  return PICTOGRAM_SHAPES[shape](color, option);
}

/** L'objet a-t-il un sprite ou un pictogramme ? */
export const hasItemIcon = (itemName: string): boolean =>
  ITEMS_WITH_SPRITE.has(ICON_ALIASES[itemName] || itemName) || !!ITEM_PICTOGRAMS[itemName];

// Groupes du sélecteur d'objets
export const ITEM_PICKER_GROUPS: [groupLabel: string, items: string[]][] = [["Équipement",["Kokiri Sword","Biggoron's Sword","Deku Shield","Hylian Shield","Mirror Shield","Goron Tunic","Zora Tunic","Iron Boots","Hover Boots","Progressive Strength","Progressive Scale","Progressive Wallet","Magic Meter","Double Defense","Stone of Agony","Giant's Knife","Gerudo Membership Card","Piece of Heart","Heart Container"]],["Objets",["Slingshot","Fairy Bow","Boomerang","Bomb Bag","Bombchus","Bombchu Bag","Progressive Hookshot","Megaton Hammer","Lens of Truth","Din's Fire","Farore's Wind","Nayru's Love","Fire Arrows","Ice Arrows","Light Arrows","Blue Fire Arrows","Bottle","Ruto's Letter","Big Poe","Ocarina","Magic Beans","Triforce Piece"]],["Chants",SONGS],["Quêtes et clés",["Zelda's Letter","Pocket Egg","Child Trade Item","Adult Trade Item","Claim Check","Prescription","Eyedrops","Gold Skulltula Token","Small Key","Boss Key","Map","Compass","Nothing (junk)"]],["Échanges",["Weird Egg","Cojiro","Odd Mushroom","Odd Potion","Poacher's Saw","Broken Goron's Sword","Eyeball Frog"]],["Masques",["Keaton Mask","Skull Mask","Spooky Mask","Bunny Hood","Gerudo Mask","Goron Mask","Zora Mask","Mask of Truth"]],["Clés par donjon",["Key Ring (Forest Temple)","Key Ring (Fire Temple)","Key Ring (Water Temple)","Key Ring (Shadow Temple)","Key Ring (Spirit Temple)","Key Ring (Gerudo Training Ground)","Key Ring (Bottom of the Well)","Key Ring (Ganon's Castle)","Key Ring and Boss Key (Forest Temple)","Key Ring and Boss Key (Fire Temple)","Key Ring and Boss Key (Water Temple)","Key Ring and Boss Key (Shadow Temple)","Key Ring and Boss Key (Spirit Temple)","Small Key (Treasure Chest Game)","Small Key (Forest Temple)","Small Key (Fire Temple)","Small Key (Water Temple)","Small Key (Shadow Temple)","Small Key (Spirit Temple)","Small Key (Gerudo Training Ground)","Small Key (Bottom of the Well)","Small Key (Ganon's Castle)","Small Key (Thieves' Hideout)","Boss Key (Forest Temple)","Boss Key (Fire Temple)","Boss Key (Water Temple)","Boss Key (Shadow Temple)","Boss Key (Spirit Temple)","Boss Key (Ganon's Castle)"]],["Âmes de boss",["Gohma Soul","King Dodongo Soul","Barinade Soul","Phantom Ganon Soul","Volvagia Soul","Morpha Soul","Bongo Bongo Soul","Twinrova Soul"]],["Ocarina",["Ocarina A Button","Ocarina C Up","Ocarina C Down","Ocarina C Left","Ocarina C Right"]],["Rubis d'argent",["Silver Rupee (Shadow Temple Shortcut)","Silver Rupee (Shadow Temple Huge Pit)","Silver Rupee (Shadow Temple Invisible Spikes)","Silver Rupee (Spirit Temple Child Torches)","Silver Rupee (Spirit Temple Sun Block)","Silver Rupee (Spirit Temple Adult Boulders)","Silver Rupee (Bottom of the Well Basement)","Silver Rupee (Ice Cavern Spinning Scythe)","Silver Rupee (Ice Cavern Push Block)","Silver Rupee (Gerudo Training Ground Slopes)","Silver Rupee (Gerudo Training Ground Lava)","Silver Rupee (Gerudo Training Ground Water)","Silver Rupee (Ganon's Castle Forest Trial)","Silver Rupee (Ganon's Castle Fire Trial)","Silver Rupee (Ganon's Castle Spirit Trial)","Silver Rupee (Ganon's Castle Light Trial)"]]];

// Sélecteur des buts de Path : les boss, puis les autres buts
export const GOAL_PICKER_GROUPS: [groupLabel: string, items: string[]][] = [
  ["Boss", ["Gohma", "King Dodongo", "Barinade", "Phantom Ganon", "Volvagia", "Morpha", "Bongo Bongo", "Twinrova", "Ganon"]],
  ["Autres buts", ["Way of the Hero", "Rainbow Bridge", "Tower", "Time", "Skulls", "Key", "Gold", "Hearts", "Evil's Bane"]],
];

/** Groupes du sélecteur d'icônes pour une liste (objets ou buts de Path). */
export const pickerGroupsFor = (source: string) => (source === "GOAL" ? GOAL_PICKER_GROUPS : ITEM_PICKER_GROUPS);

/** Listes choisies par icône plutôt que par menu. */
export const ICON_SOURCES = new Set(["ITEM", "GOAL"]);
