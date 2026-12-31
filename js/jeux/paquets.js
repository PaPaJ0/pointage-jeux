import { mancheLibre, mainSimple } from '../regles.js';
import { tete, bas, vt, N, classes, rang, victoires } from '../commun.js';
import { couleur } from '../donnees.js';
// Une carte est gardée par ses points : as 1, 2 à 9, figure 10, et le 10 frimé 20
const TOUCHES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 20, 10], nomCarte = n => n === 1 ? 'A' : n === 20 ? '10' : n === 10 ? 'J Q K' : n;
export default {
  id: 'paquets', titre: '6 paquets', sous: 'Le plus bas gagne, fin à 200', haut: false, but: () => 200, calc: mancheLibre, valeur: h => h.saute ? 0 : mainSimple(h),
  cellule: (r, i, p) => r.h[i].saute ? 'Vidé' : p[i],
  manque: (g, ids) => { const n = ids.filter(i => !g.cur.h[i]).length; return n && g.edit === null ? `Il manque ${n} joueur${n > 1 ? 's' : ''}` : ''; },
  vue(c) {
    const joue = c.g.rounds.length, ordre = '♠♥♣♦';
    return tete(c, 'fin à 200') + '<section class="liste">' + classes(c).map((i, n) => {
      const h = c.g.cur.h[i], v = victoires(c, i), k = c.ids.indexOf(i) % 4;
      return `<button class="j ${joue && !n ? 'un' : ''}" data-a="main" data-i="${i}" style="${vt(i)}" ${c.gagnant ? 'disabled' : ''}><span class="jeu ${k % 2 ? 'rouge' : ''}"><span class="num t">${c.t[i]}</span><em>${ordre[k]}\uFE0E</em><em>${ordre[k]}\uFE0E</em></span><span class="qui"><b class="nom">${N(i)}</b><small>${c.t[i] >= 200 ? 'Limite atteinte' : `${joue ? n ? rang(c.t, i, false) + 'e, ' : 'En tête, ' : ''}reste ${200 - c.t[i]}`}${v ? ', ' + v : ''}</small><i><u style="width:${Math.min(100, c.t[i] / 2)}%;background:${couleur(i)}"></u></i></span>${c.gagnant ? '<span></span>' : `<span class="num r ${h ? h.saute ? 'vide' : 'on' : ''}">${h ? h.saute ? 'Vidé' : '+' + mainSimple(h) : 'Cartes'}</span>`}</button>`;
    }).join('') + '</section>' + bas(c);
  },
  sauter: 'Tout vidé : 0',
  detail: d => d.saute ? 'A tout vidé, 0 point' : d.v != null ? 'Total entré à la main' : d.c.length ? `${d.c.length} carte${d.c.length > 1 ? 's' : ''}. Touche une carte en haut pour l'enlever.` : 'Touche chaque carte qui reste, main et table.',
  feuille: d => `<div class="reste">${TOUCHES.filter(n => d.c.includes(n)).map(n => `<button data-o="${n}" aria-label="Enlever une carte ${nomCarte(n)}">${nomCarte(n)}<small>×${d.c.filter(x => x === n).length}</small></button>`).join('')}</div><div class="g">${TOUCHES.map(n => `<button data-n="${n}" class="${n === 20 ? 'frime' : n === 10 ? 'figure' : ''}">${nomCarte(n)}${n === 20 ? '<small>20 pts</small>' : n === 10 ? '<small>10 pts</small>' : ''}</button>`).join('')}</div>`,
  toucher(d, b) { if (b.dataset.o) d.c.splice(d.c.indexOf(+b.dataset.o), 1); else d.c.push(+b.dataset.n); },
  regles: `<h3>But du jeu</h3><p>Être le premier à se débarrasser de toutes ses cartes, et avoir le moins de points à la fin de la partie.</p>
<h3>Mise en place</h3><ul><li>On joue avec des cartes ordinaires, sans joker, étalées à l'envers sur la table.</li><li>Chaque joueur choisit 11 cartes au hasard pour son jeu.</li><li>Il place ensuite 4 cartes cachées devant lui, puis 4 cartes ouvertes par-dessus.</li></ul>
<h3>À ton tour</h3><ul><li>Le premier joueur met une carte sur la table. Les suivants mettent une carte égale ou plus basse.</li><li>Tu peux jumeler des cartes identiques et les jouer dans le même tour.</li><li>Si tu ne peux pas jouer, tu ramasses toute la pile.</li></ul>
<h3>Fin de la levée</h3><ul><li>Quatre cartes identiques mettent fin à la levée.</li><li>Un 10 met aussi fin à la levée. Il est frimé : il se joue sur n'importe quelle carte.</li><li>Le même joueur rejoue ensuite, avec n'importe quelle carte.</li></ul>
<h3>Points</h3><p>Dès qu'un joueur n'a plus de cartes, la manche arrête. Il fait 0, et les autres comptent les cartes qui leur restent.</p><ul><li>As : 1 point</li><li>2 à 9 : leur valeur</li><li>Valet, dame, roi : 10 points</li><li>10 : 20 points</li></ul>
<h3>Fin de la partie</h3><p>Quand un joueur atteint 200 points, la partie arrête. Celui qui a le moins de points gagne.</p>`,
};
