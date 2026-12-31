import { mancheFlip7, mainFlip7 } from '../regles.js';
import { tete, bas, N, classes, rang, victoires } from '../commun.js';
import { couleur } from '../donnees.js';
const deux13 = d => d.c.filter(x => x === 13).length;
export default {
  id: 'flip7', titre: 'Flip 7', sous: 'With a Vengeance, premier à 200', haut: true, but: () => 200, calc: mancheFlip7, valeur: mainFlip7,
  cellule: (r, i, p) => r.h[i].saute ? 'Sauté' : p[i],
  manque: (g, ids) => { const n = ids.filter(i => !g.cur.h[i]).length; return n && g.edit === null ? `Il manque ${n} joueur${n > 1 ? 's' : ''}` : ''; },
  vue(c) {
    const max = Math.max(...Object.values(c.t));
    return tete(c, 'but : 200') + '<section>' + classes(c).map(i => {
      const h = c.g.cur.h[i], v = victoires(c, i);
      return `<button class="p" data-a="main" data-i="${i}" style="--c:${couleur(i)}" ${c.gagnant ? 'disabled' : ''}><span><b>${max ? `<span class="num rk">${rang(c.t, i, true)}</span>` : ''}${N(i)}</b><small>${max ? c.t[i] === max ? 'En tête' : max - c.t[i] + ' derrière' : 'Prêt'}${v ? ', ' + v : ''}</small></span><span class="num t">${c.t[i]}</span>${c.gagnant ? '<span></span>' : `<span class="num r ${h ? h.saute ? 'saute' : 'on' : ''}">${h ? h.saute ? 'Sauté' : '+' + mainFlip7(h) : 'Points'}</span>`}<i style="width:${Math.min(100, c.t[i] / 2)}%"></i></button>`;
    }).join('') + '</section>' + bas(c);
  },
  sauter: true,
  detail: d => d.saute ? 'Sauté, aucun point' : d.v != null ? 'Total entré à la main' : d.c.length === 7 ? 'Flip 7 ! Bonus de 15 inclus' : d.c.includes(0) ? `Le Zéro : 0 point sans Flip 7 (${d.c.length} sur 7)` : `${d.c.length} carte${d.c.length > 1 ? 's' : ''} numéro sur 7`,
  feuille: d => `<div class="g">${[...Array(14).keys()].map(n => `<button data-n="${n}" aria-pressed="${d.c.includes(n)}" ${d.c.length === 7 && !d.c.includes(n) ? 'disabled' : ''}>${n === 13 && deux13(d) === 2 ? '13×2' : n}</button>`).join('')}</div><div class="g mods">${['-2', '-4', '-6', '-8', '-10', '/2'].map(m => `<button data-m="${m}" aria-pressed="${d.m.includes(m)}">${m === '/2' ? '÷2' : m.replace('-', '−')}</button>`).join('')}</div>`,
  toucher(d, b) {
    const flip = (a, x) => a.includes(x) ? a.filter(y => y !== x) : [...a, x];
    if (b.dataset.m) d.m = flip(d.m, b.dataset.m);
    else { const n = +b.dataset.n; d.c = n === 13 && deux13(d) === 1 && d.c.length < 7 ? [...d.c, 13] : flip(d.c, n); }
  },
};
