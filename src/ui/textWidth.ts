// Largeur affichée d'un texte, mesurée avec la police des menus (pour régler la largeur des cases).
let context: CanvasRenderingContext2D | null = null;
const cache = new Map<string, number>();

export function textWidth(text: string, fontSizePx = 12, fontWeight = 400): number {
  const key = fontSizePx + "|" + fontWeight + "|" + text;
  const known = cache.get(key);
  if (known !== undefined) return known;
  if (!context) context = document.createElement("canvas").getContext("2d");
  let width = text.length * fontSizePx * 0.6; // repli sans canvas
  if (context) {
    context.font = `${fontWeight} ${fontSizePx}px ${getComputedStyle(document.body).fontFamily}`;
    width = context.measureText(text).width;
  }
  cache.set(key, width);
  return width;
}
