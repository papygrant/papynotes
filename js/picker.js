// Sélecteur d'objets par icône (colonnes « ITEM »).
import { S, cur, row } from "./store.js";
import { change } from "./actions.js";
import { icon, ICON_GROUPS, ICON_SHAPE } from "./icons.js";
import { $, esc } from "./util.js";

let target = null; // dataset du bouton qui a ouvert le sélecteur : {b, id, f}

function open(btn) {
  target = btn.dataset;
  const current = row(cur(), target.b, target.id)?.[target.f] || "";
  const custom = S.custom.ITEM || [];
  $("picker").innerHTML = `<div id="pickName">${esc(current || "Choisis un objet")}</div>`
    + ICON_GROUPS.map(([g, a]) => `<div class="lbl">${esc(g)}</div><div class="g">${a.map(n => `<button data-it="${esc(n)}" title="${esc(n)}" aria-label="${esc(n)}" aria-pressed="${n === current}">${icon(n)}</button>`).join("")}</div>`).join("")
    + `<div class="t">${custom.map(n => `<button data-it="${esc(n)}" aria-pressed="${n === current}">${esc(n)}</button>`).join("")}<button data-it="">Effacer</button><button data-it="__other">Autre (texte libre)…</button></div>`;
  const pk = $("picker");
  pk.hidden = false;
  const r = btn.getBoundingClientRect(), w = pk.offsetWidth, h = pk.offsetHeight;
  pk.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
  pk.style.top = (r.bottom + h + 8 < innerHeight ? r.bottom + 4 : Math.max(8, r.top - h - 4)) + "px";
  pk.querySelector('[aria-pressed=true]')?.focus() || pk.querySelector("button")?.focus();
}

export function closePicker() { $("picker").hidden = true; target = null }

// clic sur un bouton d'objet d'une ligne : ouvre, ou ferme s'il est déjà ouvert pour ce champ
export function togglePicker(btn) {
  $("picker").hidden || target?.id !== btn.dataset.id || target?.f !== btn.dataset.f ? open(btn) : closePicker();
}

export function initPicker() {
  $("picker").addEventListener("mouseover", e => { const b = e.target.closest("[data-it]"); if (b && ICON_SHAPE[b.dataset.it]) $("pickName").textContent = b.dataset.it });
  $("picker").addEventListener("click", e => {
    const b = e.target.closest("[data-it]");
    if (!b || !target) return;
    const { b: k, id, f } = target, v = b.dataset.it;
    closePicker();
    change(s => { const r = row(s, k, id); if (!r) return; if (v === "__other") { r[f] = ""; r["_" + f] = 1 } else { r[f] = v; delete r["_" + f] } });
    if (v === "__other") document.querySelector(`[data-row="${CSS.escape(id)}"] input[data-f="${f}"]`)?.focus();
    else document.querySelector(`[data-row="${CSS.escape(id)}"] [data-f="${f}"]`)?.focus();
  });
  document.addEventListener("pointerdown", e => { if (!$("picker").hidden && !e.target.closest("#picker,[data-pick]")) closePicker() });
  addEventListener("keydown", e => { if (e.key === "Escape" && !$("picker").hidden) closePicker() });
  document.querySelector("main").addEventListener("scroll", closePicker);
}
