// Modifications de la seed en cours, avec annulation.
import { S, cur, touch, persist, pending } from "./store.js";
import { render } from "./render.js";

const undoStack = [];
const UNDO_MAX = 60;

export function snapshot() {
  undoStack.push(JSON.stringify(cur()));
  if (undoStack.length > UNDO_MAX) undoStack.shift();
}

// toute modification passe par ici : annulable, enregistrée, affichée
export function change(fn) {
  snapshot();
  fn(cur());
  touch();
  render();
}

export function undo() {
  const prev = undoStack.pop();
  if (!prev) return;
  const s = JSON.parse(prev);
  S.sessions[s.id] = s; S.cur = s.id;
  pending.seeds.add(s.id);
  persist();
  render();
}
