// Fenêtre « Enregistrer la fiche » : enregistre, remplace ou supprime une fiche.
import { PRESETS } from "./data/presets.js";
import { S, cur, pending, persist, tplFromSeed, renameWithPreset, listFiches } from "./store.js";
import { change } from "./actions.js";
import { render } from "./render.js";
import { $ } from "./util.js";

let armed = false; // suppression : il faut toucher deux fois

function refresh() {
  const n = $("tplName").value.trim(), exists = listFiches().includes(n);
  $("tplWarn").hidden = !exists; $("tplOk").disabled = !n;
  const del = $("tplDel");
  del.hidden = !exists || n === "Fiche vierge"; del.textContent = "Supprimer cette fiche";
  $("tplRestore").hidden = !S.hidden.length;
  armed = false; $("tplConfirm").hidden = true;
}

export function initFiches() {
  $("saveTpl").onclick = () => { const s = cur(); $("tplName").value = s.preset === "Fiche vierge" ? "" : s.preset; refresh(); $("tplDlg").showModal(); $("tplName").focus() };
  $("tplName").oninput = refresh;
  $("tplOk").onclick = () => {
    const n = $("tplName").value.trim();
    if (!n) return;
    S.templates[n] = tplFromSeed(cur()); S.hidden = S.hidden.filter(h => h !== n); S.tplUpdated = Date.now(); pending.templates = true;
    change(s => { renameWithPreset(s, n); s.preset = n });
    $("tplDlg").close(); $("status").textContent = "Fiche « " + n + " » enregistrée";
  };
  $("tplDel").onclick = () => {
    if (!armed) { armed = true; $("tplConfirm").hidden = false; return }
    const n = $("tplName").value.trim();
    delete S.templates[n];
    if (PRESETS[n] && !S.hidden.includes(n)) S.hidden.push(n);
    S.tplUpdated = Date.now(); pending.templates = true;
    persist(); render(); $("tplDlg").close(); $("status").textContent = "Fiche « " + n + " » supprimée";
  };
  $("tplRestore").onclick = () => {
    S.hidden = []; S.tplUpdated = Date.now(); pending.templates = true;
    persist(); render(); refresh();
  };
}
