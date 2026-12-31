import { S, garder, vide, jeu, actifs, sauvegarde, restaurer, ajouter, retirer, nom, couleur } from './donnees.js';
import { $, esc, N, signe, av, rond } from './commun.js';
import { totaux, fin } from './regles.js';
import flip7 from './jeux/flip7.js';
import skyjo from './jeux/skyjo.js';
import paquets from './jeux/paquets.js';
import libre from './jeux/libre.js';
// Pour ajouter un jeu : un fichier dans js/jeux, un style dans css, puis une ligne ici
const JEUX = [flip7, skyjo, paquets, libre];
const app = $('app'), dm = $('main'), dj = $('dj'), dr = $('dr'), ds = $('ds');
let J = null, sur = false, qui = null, d = null;

function contexte(j) {
  const g = jeu(j.id), ids = actifs(g), haut = j.id === 'libre' ? g.opts.sens !== 'bas' : j.haut, but = j.but(g.opts);
  const t = totaux(g.rounds, j.calc, ids), f = g.edit === null ? fin(t, haut, but) : { gagnant: null, egalite: false };
  return { g, ids, haut, t, ...f, sur, calc: j.calc, cellule: j.cellule, manque: j.manque(g, ids), titre: j.id === 'libre' && g.opts.nom ? esc(g.opts.nom) : j.titre };
}
function accueil() {
  document.body.dataset.ecran = 'accueil';
  const autonome = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  return `<div class="salut"><h1>On joue à quoi ?</h1></div><button class="equipe" data-a="joueurs">${S.joueurs.slice(0, 6).map(j => av(j.id)).join('')}<b>${S.joueurs.length ? 'Joueurs' : 'Entrer les joueurs'}</b></button><nav>${JEUX.map(j => {
    const c = contexte(j), n = c.g.rounds.length;
    return `<a class="tuile ${j.id}" href="#${j.id}"><span class="dessin" aria-hidden="true">${{ flip7: '<i>5</i><i>9</i><i>13</i>', skyjo: '<i>−2</i><i>0</i><i>12</i>', paquets: '<i>A</i><i>10</i><i>K</i>', libre: '<i>+</i><i>=</i><i>?</i>' }[j.id] || ''}</span><span><b>${c.titre}</b><small>${c.gagnant ? N(c.gagnant) + ' a gagné' : n ? `En cours, manche ${n + 1}` : j.sous}</small></span></a>`;
  }).join('')}</nav>${autonome ? '' : `<p class="astuce">Pour l'avoir comme une app : menu Partager (iPhone) ou ⋮ (Android), puis « Ajouter à l'écran d'accueil ».</p>`}<div class="rang copie">${S.joueurs.length ? '<button class="b" data-a="copier">Sauvegarder</button>' : ''}<button class="b" data-a="ouvrirsauvegarde">Restaurer</button></div>`;
}
function rendre() {
  if (J) {
    const c = contexte(J);
    if (c.ids.length < 2) { document.body.dataset.ecran = J.id; app.innerHTML = `<header>${rond('accueil', 'retour', 'Retour aux jeux')}<div><h1>${c.titre}</h1><span>Il faut au moins 2 joueurs</span></div></header><button class="gros" data-a="joueurs">Entrer les joueurs</button>`; }
    else { document.body.dataset.ecran = J.id; app.innerHTML = J.vue(c); }
  } else app.innerHTML = accueil();
  garder();
}
const calme = matchMedia('(prefers-reduced-motion: reduce)');
function glisser(f) { if (calme.matches || !document.startViewTransition) return f(); const v = document.startViewTransition(f); for (const p of [v.ready, v.finished]) p.catch(() => {}); }
function fete() {
  if (calme.matches) return;
  const e = document.createElement('div'); e.className = 'fete';
  e.innerHTML = Array.from({ length: 70 }, (_, k) => `<i style="--x:${Math.random() * 100}%;--dx:${Math.random() * 120 - 60}px;--d:${1.6 + Math.random() * 1.6}s;--r:${Math.random() * .6}s;--c:${['#ffd60a', '#5cc8ff', '#ff7a66', '#c3a6ff', '#7be08a'][k % 5]}"></i>`).join('');
  document.body.append(e); setTimeout(() => e.remove(), 4200);
}
function aller() { J = JEUX.find(j => '#' + j.id === location.hash) || null; sur = false; for (const x of [dm, dj, dr, ds]) if (x.open) x.close(); glisser(() => { rendre(); scrollTo(0, 0); }); veiller(); }
// l'écran du téléphone reste allumé pendant une partie, si l'appareil le permet
let veille = null;
async function veiller() { try { if (J && !veille) { veille = await navigator.wakeLock.request('screen'); veille.onrelease = () => veille = null; } else if (!J && veille) await veille.release(); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden) veiller(); });

// ---- entrer la main d'un joueur ----
const copie = x => JSON.parse(JSON.stringify(x));
function entete() { $('mt').textContent = nom(qui); $('ms').textContent = signe(J.valeur(d)); $('md').textContent = J.detail(d); const g = jeu(J.id); $('mok').textContent = g.edit === null && actifs(g).some(i => i !== qui && !g.cur.h[i]) ? 'OK, joueur suivant' : 'OK'; }
function feuille() { entete(); $('mc').innerHTML = J.feuille(d); }
function ouvrir(i) {
  const h = jeu(J.id).cur.h[i]; qui = i; d = { c: [], m: [], v: null, saute: false, ...(h ? copie(h) : {}) };
  $('mv').value = d.v ?? ''; $('msaute').hidden = !J.sauter; $('msaute').textContent = J.sauter || ''; $('mpm').hidden = !J.negatif; feuille(); if (!dm.open) dm.showModal(); dm.scrollTop = 0;
}
function valider() {
  const g = jeu(J.id), ids = actifs(g); g.cur.h[qui] = d; rendre();
  const k = ids.indexOf(qui), suite = g.edit === null && ids.map((_, n) => ids[(k + 1 + n) % ids.length]).find(i => !g.cur.h[i]);
  suite ? ouvrir(suite) : dm.close();
}
const nombre = (x, neg) => { const m = x.replace('−', '-').match(neg ? /^-?\d*/ : /^\d*/); return m ? m[0] : ''; };
$('mc').onclick = e => { const b = e.target.closest('button'); if (!b) return; d.saute = false; d.v = null; $('mv').value = ''; J.toucher(d, b); feuille(); };
const tape = () => { const x = $('mv').value = nombre($('mv').value, J.negatif); d = { c: [], m: [], v: x === '' || x === '-' ? null : +x, saute: false }; feuille(); };
$('mv').oninput = tape;
$('mpm').onclick = () => { const x = $('mv').value; $('mv').value = x.startsWith('-') ? x.slice(1) : '-' + x; tape(); };
$('msaute').onclick = () => { d = { c: [], m: [], v: null, saute: true }; valider(); };
$('mok').onclick = valider; $('mx').onclick = () => dm.close();

// ---- joueurs ----
function listeJoueurs() {
  const g = J && jeu(J.id), L = S.joueurs.length;
  $('jt').textContent = g ? "Les flèches changent l'ordre de jeu. Un joueur absent garde ses points." : 'Les mêmes joueurs servent à tous les jeux. Les noms restent sur ce téléphone.';
  $('jl').innerHTML = S.joueurs.map((j, i) => `<div class="pr" data-i="${j.id}"><input id="n${j.id}" maxlength="16" autocomplete="off" aria-label="Nom du joueur ${i + 1}" placeholder="Joueur ${i + 1}" value="${esc(j.n)}"><button data-p="-1" aria-label="Monter" ${i ? '' : 'disabled'}>↑</button><button data-p="1" aria-label="Descendre" ${i < L - 1 ? '' : 'disabled'}>↓</button>${g ? `<button class="x" data-p="off" aria-pressed="${!g.off[j.id]}">${g.off[j.id] ? 'Absent' : 'Joue'}</button>` : '<button class="x" data-p="x">Retirer</button>'}</div>`).join('');
}
const ajout = () => { const i = ajouter(J?.id); listeJoueurs(); rendre(); $('n' + i).focus(); };
$('sx').onclick = () => ds.close();
$('sok').onclick = () => { if (restaurer($('st').value)) { ds.close(); rendre(); } else $('sm').textContent = "Ce texte n'est pas une sauvegarde complète. Recopie-la au complet."; };
$('rok').onclick = () => dr.close(); $('ja').onclick = ajout; $('jok').onclick = () => dj.close();
$('jl').oninput = e => { S.joueurs.find(j => j.id === e.target.closest('.pr').dataset.i).n = e.target.value; rendre(); };
$('jl').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const id = b.closest('.pr').dataset.i, k = S.joueurs.findIndex(j => j.id === id), p = b.dataset.p;
  if (p === 'x') { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Sûr ?'; return; } retirer(id); }
  else if (p === 'off') { const g = jeu(J.id); g.off[id] ? delete g.off[id] : (g.off[id] = true, delete g.cur.h[id], g.cur.ferme === id && (g.cur.ferme = null)); }
  else { const n = k + +p;[S.joueurs[k], S.joueurs[n]] = [S.joueurs[n], S.joueurs[k]]; }
  listeJoueurs(); rendre();
};

// ---- actions communes ----
const finCorrection = g => { g.cur = g.stash || vide(); g.stash = null; g.edit = null; };
const A = {
  accueil() { location.hash = ''; },
  joueurs() { listeJoueurs(); dj.showModal(); if (!S.joueurs.length) ajout(); },
  async copier(g, b) {
    try { await navigator.clipboard.writeText(sauvegarde()); b.textContent = 'Copiée !'; }
    catch (e) { A.ouvrirsauvegarde(); $('st').value = sauvegarde(); $('sm').textContent = 'Copie ce texte et garde-le dans tes notes.'; $('st').select(); }
  },
  ouvrirsauvegarde() { $('st').value = ''; $('sm').textContent = 'Colle ici ta sauvegarde. Elle remplace les joueurs et les parties de cet appareil.'; ds.showModal(); },
  regles() { $('rt').textContent = 'Règles : ' + J.titre; $('rc').innerHTML = J.regles; dr.showModal(); dr.scrollTop = 0; $('rok').focus({ preventScroll: true }); },
  main: (g, b) => ouvrir(b.dataset.i),
  ferme(g, b) { g.cur.ferme = g.cur.ferme === b.dataset.i ? null : b.dataset.i; rendre(); },
  terminer(g) {
    if (J.direct) { if (!Object.keys(g.cur.h).length) return; for (const i of actifs(g)) if (g.edit === null) g.cur.h[i] ??= { v: 0 }; }
    if (g.edit !== null) { g.rounds[g.edit] = g.cur; finCorrection(g); } else { g.rounds.push(g.cur); g.cur = vide(); }
    glisser(() => { rendre(); scrollTo(0, 0); }); if (contexte(J).gagnant) fete();
  },
  corriger(g, b) { if (g.edit === null) g.stash = g.cur; g.edit = +b.dataset.k; g.cur = copie(g.rounds[g.edit]); sur = false; rendre(); scrollTo(0, 0); },
  annuler(g) { finCorrection(g); rendre(); },
  supprimer(g) { g.rounds.splice(g.edit, 1); finCorrection(g); rendre(); },
  demander() { sur = true; rendre(); }, non() { sur = false; rendre(); },
  nouvelle(g) { const w = contexte(J).gagnant; if (w) g.wins[w] = (g.wins[w] || 0) + 1; Object.assign(g, { rounds: [], cur: vide(), edit: null, stash: null }); sur = false; glisser(() => { rendre(); scrollTo(0, 0); }); },
  sens(g, b) { g.opts.sens = b.dataset.v; rendre(); },
  pm(g, b) { const x = $('p' + b.dataset.i); x.value = x.value.startsWith('-') ? x.value.slice(1) : '-' + x.value; points(g, x); x.focus(); },
};
function points(g, x) { x.value = nombre(x.value, true); const i = x.dataset.pts; if (x.value === '' || x.value === '-') delete g.cur.h[i]; else g.cur.h[i] = { v: +x.value }; garder(); }
app.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](J && jeu(J.id), b); };
app.oninput = e => {
  const g = J && jeu(J.id), x = e.target; if (!g) return;
  if (x.dataset.pts) points(g, x);
  if (x.dataset.opt) { if (x.dataset.opt === 'but') x.value = nombre(x.value); g.opts[x.dataset.opt] = x.value; garder(); if (x.dataset.opt === 'nom') app.querySelector('h1').textContent = x.value || J.titre; }
};
app.addEventListener('toggle', e => { if (J && e.target.isConnected && e.target.tagName === 'DETAILS') { const o = jeu(J.id).opts; if (!!o.ouvert !== e.target.open) { o.ouvert = e.target.open; o.ouvert ? garder() : rendre(); } } }, true);
addEventListener('hashchange', aller);
aller();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
