import { mancheSkyjo, mainSimple } from '../regles.js';
import { tete, bas, N, classes, rang, victoires, signe } from '../commun.js';
import { couleur } from '../donnees.js';
const teinte = n => n < 0 ? 'neg' : n === 0 ? 'zero' : n < 5 ? 'bas' : n < 9 ? 'moyen' : 'haut';
export default {
  id: 'skyjo', titre: 'Skyjo', sous: 'Le plus bas gagne, fin à 100', haut: false, but: () => 100, calc: mancheSkyjo, valeur: mainSimple, negatif: true,
  cellule: (r, i, p) => { const x2 = r.ferme === i && p[i] !== mainSimple(r.h[i]); return `<span class="${r.ferme === i ? 'ferme' : ''}">${signe(p[i])}${x2 ? '<small> ×2</small>' : ''}</span>`; },
  manque: (g, ids) => { const n = ids.filter(i => !g.cur.h[i]).length; return n && g.edit === null ? `Il manque ${n} joueur${n > 1 ? 's' : ''}` : g.cur.ferme ? '' : 'Qui a fermé la manche ?'; },
  vue(c) {
    const p = mancheSkyjo(c.g.cur), joue = c.g.rounds.length;
    return tete(c, 'fin à 100') + `<section class="tapis">${classes(c).map(i => {
      const h = c.g.cur.h[i], d = h && c.g.cur.ferme === i && p[i] !== mainSimple(h);
      return `<button class="carte" data-a="main" data-i="${i}" style="--c:${couleur(i)}" ${c.gagnant ? 'disabled' : ''}><b>${joue ? rang(c.t, i, false) + '. ' : ''}${N(i)}</b><span class="num t">${signe(c.t[i])}</span>${c.gagnant ? '' : `<span class="r ${h ? 'on' : ''} ${d ? 'double' : ''}">${h ? (p[i] < 0 ? '' : '+') + signe(p[i]) + (d ? ' (doublé)' : '') : 'Entrer les cartes'}</span>`}<small>${victoires(c, i)}</small><i><u style="width:${Math.max(0, Math.min(100, c.t[i]))}%"></u></i></button>`;
    }).join('')}</section>` + (c.gagnant ? '' : `<section class="fermeur"><h2>Qui a fermé la manche ?</h2><div class="rang">${c.ids.map(i => `<button class="b" data-a="ferme" data-i="${i}" aria-pressed="${c.g.cur.ferme === i}">${N(i)}</button>`).join('')}</div><p>Ses points doublent si un autre a autant ou moins que lui.</p></section>`) + bas(c);
  },
  detail: d => d.v != null ? 'Total entré à la main' : d.c.length ? `${d.c.length} carte${d.c.length > 1 ? 's' : ''} sur 12. Touche une carte pour l'enlever.` : 'Touche les cartes restantes. Colonne éliminée : laisse vide.',
  feuille: d => `<div class="grille">${[...Array(12).keys()].map(k => k < d.c.length ? `<button class="${teinte(d.c[k])}" data-o="${k}" aria-label="Enlever ${signe(d.c[k])}">${signe(d.c[k])}</button>` : '<span></span>').join('')}</div><div class="g clavier">${[...Array(15).keys()].map(k => k - 2).map(n => `<button class="${teinte(n)}" data-n="${n}" ${d.c.length === 12 ? 'disabled' : ''}>${signe(n)}</button>`).join('')}</div>`,
  toucher(d, b) { d.c = b.dataset.o ? d.c.filter((_, k) => k !== +b.dataset.o) : [...d.c, +b.dataset.n]; },
};
