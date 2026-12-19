// Fenêtre « Enregistrer la fiche » : enregistre, remplace ou supprime une fiche.
import { PRESETS } from "./data/presets.js";
import { S, cur, pending, persist, tplFromSeed, renameWithPreset } from "./store.js";
import { change } from "./actions.js";
import { render } from "./render.js";
import { $ } from "./util.js";

let armed = false; // suppression : il faut toucher deux fois

function refresh() {
  const n = $("tplName").value.trim(), exists = !!(S.templates[n] || PRESETS[n]);
  $("tplWarn").hidden = !exists; $("tplOk").disabled = !n;
  const del = $("tplDel");
  if (S.templates[n]) { del.hidden = false; del.textContent = PRESETS[n] ? "Rétablir la fiche d'origine" : "Supprimer cette fiche" } else del.hidden = true;
  armed = false; $("tplConfirm").hidden = true;
}

export function initFiches() {
  $("saveTpl").onclick = () => { const s = cur(); $("tplName").value = s.preset === "Fiche vierge" ? "" : s.preset; refresh(); $("tplDlg").showModal(); $("tplName").focus() };
  $("tplName").oninput = refresh;
  $("tplOk").onclick = () => {
    const n = $("tplName").value.trim();
    if (!n) return;
    S.templates[n] = tplFromSeed(cur()); S.tplUpdated = Date.now(); pending.templates = true;
    change(s => { renameWithPreset(s, n); s.preset = n });
    $("tplDlg").close(); $("status").textContent = "Fiche « " + n + " » enregistrée";
  };
  $("tplDel").onclick = () => {
    if (!armed) { armed = true; $("tplConfirm").hidden = false; return }
    const n = $("tplName").value.trim();
    delete S.templates[n]; S.tplUpdated = Date.now(); pending.templates = true;
    persist(); render(); $("tplDlg").close();
  };
}
