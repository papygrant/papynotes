// Point d'entrée : branche les événements de la page puis affiche.
import { BLOCKS } from "./data/blocks.js";
import { S, cur, row, nrow, touch, persist, setOn, applyTpl, blank, renameWithPreset } from "./store.js";
import { change, snapshot, undo } from "./actions.js";
import { addCustom } from "./options.js";
import { render, doFind } from "./render.js";
import { initPicker, togglePicker } from "./picker.js";
import { initFiches } from "./fiches.js";
import { startSync } from "./sync.js";
import { $ } from "./util.js";

// ---------- clics (délégués : les blocs sont reconstruits à chaque rendu) ----------
document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-close")) { b.closest("dialog").close(); return }
  if (b.hasAttribute("data-pick")) { togglePicker(b); return }
  if (b.dataset.add) { // + Ligne
    const k = b.dataset.add;
    let id;
    change(s => { const r = nrow(); id = r.id; (s.b[k] || (s.b[k] = [])).push(r) });
    const el = document.querySelector(`[data-row="${id}"] select,[data-row="${id}"] input`);
    el?.scrollIntoView({ block: "nearest" }); el?.focus();
    return;
  }
  if (b.dataset.hide) { const k = b.dataset.hide; change(s => setOn(s, k, false)); return }
  if (b.dataset.act) { // ✓ fait / ✕ supprimer la ligne
    const { b: k, id } = b.dataset;
    change(s => { const a = s.b[k], i = a.findIndex(r => r.id === id); if (i < 0) return; if (b.dataset.act === "del") a.splice(i, 1); else a[i].done = !a[i].done });
  }
});

// ---------- menus, cases à cocher, texte libre validé ----------
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.t && t.tagName === "INPUT") { // texte libre : rejoint la liste
    addCustom(t.dataset.t, t.value);
    if (t.value.trim()) { const { b: k, id, f } = t.dataset; change(s => { const r = row(s, k, id); if (r) { r[f] = t.value.trim(); delete r["_" + f] } }) }
    else persist();
    return;
  }
  if (t.id === "addBlock") { const k = t.value; if (k) { change(s => setOn(s, k, true)); document.getElementById("b-" + k)?.scrollIntoView({ block: "nearest" }) } return }
  if (t.dataset.set) { const id = t.dataset.set; change(s => { if (id === "players") s.players = t.checked; else setOn(s, id, t.checked) }); return }
  if (t.dataset.f && t.tagName === "SELECT") {
    const { b: k, id, f } = t.dataset;
    if (t.value === "__other") { change(s => { const r = row(s, k, id); r[f] = ""; r["_" + f] = 1 }); document.querySelector(`[data-row="${CSS.escape(id)}"] [data-f="${f}"]`)?.focus(); return }
    change(s => { const r = row(s, k, id); if (r) r[f] = t.value });
  }
});

// ---------- frappe dans les champs texte (sans réafficher) ----------
// une seule étape d'annulation par champ : on photographie à la première frappe
let typedSinceFocus = false;
document.addEventListener("focusin", () => { typedSinceFocus = false });
document.addEventListener("input", e => {
  const t = e.target, s = cur();
  if (t.tagName === "SELECT" || t.dataset.set || t.id === "find" || t.id === "tplName") return;
  if (!typedSinceFocus) { snapshot(); typedSinceFocus = true }
  if (t.dataset.f) { const r = row(s, t.dataset.b, t.dataset.id); if (!r) return; r[t.dataset.f] = t.value }
  else if (t.id === "notes") s.notes = t.value;
  else if (["stext", "p1", "p2"].includes(t.id)) s[t.id] = t.value;
  else return;
  touch(); doFind();
});

// ---------- en-tête ----------
$("find").oninput = doFind;
$("find").addEventListener("keydown", e => { if (e.key === "Escape") { $("find").value = ""; doFind() } });
$("preset").onchange = () => change(s => { const name = $("preset").value; renameWithPreset(s, name); applyTpl(s, name) });
$("new").onclick = () => change(s => { const n = blank($("preset").value || "Standard"); for (const k of Object.keys(s)) delete s[k]; Object.assign(s, n, { id: S.cur }) });
$("openCfg").onclick = () => $("cfgDlg").showModal();
$("undo").onclick = undo;
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.target.matches("input,textarea")) { e.preventDefault(); undo() } });

// export de l'Artifact Claude (tableau des notes)
addEventListener("claude:export", e => {
  const s = cur(), rows = [];
  for (const b of BLOCKS) if (s.on.includes(b.id)) (s.b[b.id] || []).forEach(r => {
    const v = b.cols.map(c => r[c.f]).filter(Boolean);
    if (v.length) rows.push({ Bloc: b.title, Note: v.join(" → "), Joueur: r.pl || "", Fait: r.done ? "oui" : "" });
  });
  if (s.notes) rows.push({ Bloc: "Notes libres", Note: s.notes, Joueur: "", Fait: "" });
  e.detail?.setRows?.("#blocks", rows);
});

initFiches();
initPicker();
render();
startSync();
