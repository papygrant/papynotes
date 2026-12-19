// Affichage : tout l'écran est reconstruit à partir de l'état à chaque changement.
import { BLOCKS, SETTINGS } from "./data/blocks.js";
import { PRESETS } from "./data/presets.js";
import { S, cur } from "./store.js";
import { opts } from "./options.js";
import { icon } from "./icons.js";
import { $, esc } from "./util.js";

const PLAYERS = ["J1", "J2", "J1+J2"];

// attributs communs à tous les champs d'une ligne : bloc, ligne, champ
const fieldAttrs = (r, c, bk) => `data-b="${bk}" data-id="${esc(r.id)}" data-f="${c.f}" aria-label="${esc(c.label || c.f)}" title="${esc(r[c.f] || c.label)}"`;

function cell(r, c, bk) {
  const k = c.f, t = c.src, a = fieldAttrs(r, c, bk);
  if (t === "ITEM" && !r["_" + k]) return `<button class="itb" data-pick ${a}>${r[k] ? (icon(r[k]) || `<span class="itx">${esc(r[k])}</span>`) : "<span class=\"itx\">—</span>"}</button>`;
  if (t === "fixed") return `<span class="fixed">${esc(r[k])}</span>`;
  if (t === "num") return `<input ${a} inputmode="numeric" value="${esc(r[k])}" placeholder="${esc(c.label)}">`;
  if (r["_" + k]) return `<input ${a} data-t="${t}" value="${esc(r[k])}" placeholder="Texte libre">`;
  return `<select ${a}>${opts(t, r[k] || "")}</select>`;
}

const gridColumns = (cols, pl) => cols.map(c => c.src === "ITEM" ? "36px" : `minmax(0,${c.w}fr)`).join(" ") + (pl ? " minmax(0,.55fr)" : "") + " auto";

function rowHtml(r, b, tc, pl) {
  const k = b.id, ids = `data-b="${k}" data-id="${esc(r.id)}"`;
  const player = pl ? `<select ${ids} data-f="pl" aria-label="Joueur"><option value="">—</option>${PLAYERS.map(p => `<option${r.pl === p ? " selected" : ""}>${p}</option>`).join("")}</select>` : "";
  const actions = `<span class="act"><button class="ic${r.done ? " on" : ""}" data-act="done" ${ids} aria-label="Fait" title="Fait">✓</button><button class="ic" data-act="del" ${ids} aria-label="Supprimer la ligne" title="Supprimer la ligne">✕</button></span>`;
  return `<div class="r${r.done ? " done" : ""}" data-row="${esc(r.id)}" style="grid-template-columns:${tc}">${b.cols.map(c => cell(r, c, k)).join("")}${player}${actions}</div>`;
}

function blockHtml(b, s) {
  const k = b.id, t = b.title, pl = s.players;
  const ctl = `<button data-hide="${k}" title="Retirer ce bloc" aria-label="Retirer le bloc ${esc(t)}">✕</button>`;
  if (b.text) return `<section class="block" id="b-${k}"><div class="bh"><h2>${esc(t)}</h2>${ctl}</div><textarea id="notes" placeholder="Routing, trucs à vérifier…">${esc(s.notes)}</textarea></section>`;
  const rows = s.b[k] || [], tc = gridColumns(b.cols, pl);
  const head = `<div class="cols" style="grid-template-columns:${tc}">${b.cols.map(c => `<span>${esc(c.label)}</span>`).join("")}${pl ? "<span>Joueur</span>" : ""}<span style="width:58px"></span></div>`;
  const body = rows.map(r => rowHtml(r, b, tc, pl)).join("");
  return `<section class="block${b.wide ? " wide" : ""}" id="b-${k}"><div class="bh"><h2>${esc(t)}</h2><button data-add="${k}" title="Ajouter une ligne">+ Ligne</button>${ctl}</div>${rows.length ? head : ""}<div class="rows">${body || `<p class="empty">Aucune ligne.</p>`}</div></section>`;
}

function tplOptions() {
  const custom = Object.keys(S.templates).filter(n => !PRESETS[n]).sort();
  return [...Object.keys(PRESETS), ...custom].map(n => `<option value="${esc(n)}">${esc(n)}${S.templates[n] && PRESETS[n] ? " (modifiée)" : ""}</option>`).join("");
}

export function render() {
  const s = cur(), on = new Set(s.on);
  $("preset").innerHTML = tplOptions() + (PRESETS[s.preset] || S.templates[s.preset] ? "" : `<option value="${esc(s.preset)}">${esc(s.preset)}</option>`);
  $("preset").value = s.preset;
  $("dl-tpl").innerHTML = Object.keys({ ...PRESETS, ...S.templates }).map(n => `<option value="${esc(n)}">`).join("");
  SETTINGS.forEach(([box, items]) => $(box).innerHTML = items.map(([id, l]) => `<label><input type="checkbox" data-set="${id}"${(id === "players" ? s.players : on.has(id)) ? " checked" : ""}> ${esc(l)}</label>`).join(""));
  $("playersBox").hidden = !s.players;
  const vis = BLOCKS.filter(b => on.has(b.id)), hidden = BLOCKS.filter(b => !on.has(b.id));
  $("blocks").innerHTML = vis.map(b => blockHtml(b, s)).join("")
    + (hidden.length ? `<div class="addb"><select id="addBlock" aria-label="Ajouter un bloc"><option value="">+ Ajouter un bloc…</option>${hidden.map(b => `<option value="${b.id}">${esc(b.title)}</option>`).join("")}</select></div>` : "");
  for (const id of ["stext", "p1", "p2"]) if (document.activeElement !== $(id)) $(id).value = s[id] || "";
  doFind();
}

// Recherche « Où est… » : liste les lignes qui contiennent le texte et les encadre
export function doFind() {
  const q = $("find").value.trim().toLowerCase();
  document.querySelectorAll(".match").forEach(e => e.classList.remove("match"));
  if (!q) { $("found").innerHTML = ""; return }
  const s = cur(), out = [];
  for (const b of BLOCKS) {
    if (!s.on.includes(b.id)) continue;
    (s.b[b.id] || []).forEach(r => {
      const vals = b.cols.map(c => r[c.f]).filter(Boolean);
      if (vals.length > (b.fixed ? 1 : 0) && vals.some(v => String(v).toLowerCase().includes(q))) {
        out.push(`${b.title} : ${vals.join(" → ")}${r.pl ? " (" + r.pl + ")" : ""}`);
        document.querySelector(`[data-row="${CSS.escape(r.id)}"]`)?.classList.add("match");
      }
    });
  }
  if (s.notes.toLowerCase().includes(q)) out.push("Notes libres");
  $("found").innerHTML = out.length ? out.slice(0, 14).map(t => `<div>${esc(t)}</div>`).join("") : `<div>Rien de noté pour « ${esc(q)} ».</div>`;
}
