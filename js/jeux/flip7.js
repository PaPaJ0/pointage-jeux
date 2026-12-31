import { mancheFlip7, mainFlip7 } from '../regles.js';
import { tete, bas, av, vt, N, classes, rang, victoires } from '../commun.js';
const deux13 = d => d.c.filter(x => x === 13).length;
export default {
  id: 'flip7', titre: 'Flip 7', sous: 'With a Vengeance, premier à 200', haut: true, but: () => 200, calc: mancheFlip7, valeur: mainFlip7,
  cellule: (r, i, p) => r.h[i].saute ? 'Sauté' : p[i],
  manque: (g, ids) => { const n = ids.filter(i => !g.cur.h[i]).length; return n && g.edit === null ? `Il manque ${n} joueur${n > 1 ? 's' : ''}` : ''; },
  vue(c) {
    let premier = false;
    const max = Math.max(...Object.values(c.t));
    return tete(c, 'but : 200') + '<section class="liste">' + classes(c).map(i => {
      const h = c.g.cur.h[i], v = victoires(c, i);
      const un = max > 0 && c.t[i] === max && !premier; if (un) premier = true;
      return `<button class="p ${un ? 'un' : ''}" data-a="main" data-i="${i}" style="${vt(i)}" ${c.gagnant ? 'disabled' : ''}>${av(i)}<span class="qui"><b class="nom">${N(i)}</b><small>${max ? c.t[i] === max ? 'En tête' : `${rang(c.t, i, true)}e, ${max - c.t[i]} derrière` : 'Prêt'}${v ? ', ' + v : ''}</small></span><span class="num t">${c.t[i]}</span>${c.gagnant ? '<span></span>' : `<span class="num r ${h ? h.saute ? 'saute' : 'on' : ''}">${h ? h.saute ? 'Sauté' : '+' + mainFlip7(h) : 'Points'}</span>`}<i><u style="width:${Math.min(100, c.t[i] / 2)}%"></u></i></button>`;
    }).join('') + '</section>' + bas(c);
  },
  sauter: 'Sauté : 0',
  regles: `<p>Version With a Vengeance.</p><h3>But du jeu</h3><p>Être en tête quand quelqu'un atteint 200 points. Chaque manche, on pige des cartes sans tomber deux fois sur le même numéro.</p>
<h3>À ton tour</h3><ul><li>Le donneur donne une carte visible à chacun. Ensuite, à ton tour, tu piges ou tu restes.</li><li>Un numéro que tu as déjà : tu sautes, 0 point pour la manche.</li><li>7 cartes numéro : c'est un Flip 7. Tu gagnes 15 points de plus et la manche arrête tout de suite.</li></ul>
<h3>Cartes spéciales</h3><ul><li><b>Le Zéro :</b> ta manche vaut 0, sauf si tu fais un Flip 7. Tu ne peux pas choisir de rester.</li><li><b>Unlucky 7 :</b> tu jettes tes autres cartes et tu gardes seulement ce 7. Il ne te fait pas sauter.</li><li><b>Lucky 13 :</b> tu as droit à un deuxième 13. Un troisième te fait sauter.</li></ul>
<h3>Cartes action</h3><p>Tu peux viser n'importe qui n'a pas sauté, même un joueur qui est resté.</p><ul><li><b>Just One More :</b> le joueur pige une dernière carte, puis il reste.</li><li><b>Flip Four :</b> le joueur pige 4 cartes, une à la fois. Il arrête s'il saute ou s'il fait un Flip 7.</li><li><b>Swap :</b> tu échanges deux cartes visibles entre deux joueurs.</li><li><b>Steal :</b> tu prends une carte à quelqu'un.</li><li><b>Discard :</b> tu fais jeter une carte à quelqu'un.</li></ul>
<h3>Modificateurs</h3><p>Les −2 à −10 et le ÷2 se donnent à un joueur qui n'a pas sauté. Ils ne comptent pas pour le Flip 7.</p>
<h3>Points, dans l'ordre</h3><ol><li>Additionne tes cartes numéro.</li><li>Avec le ÷2, coupe en deux et arrondis vers le bas.</li><li>Enlève les moins, sans descendre sous 0.</li><li>Ajoute 15 pour un Flip 7.</li></ol>
<h3>Fin de la partie</h3><p>À la fin de la manche où quelqu'un a 200 points ou plus, le plus haut total gagne. En cas d'égalité, l'app fait rejouer une manche.</p>`,
  detail: d => d.saute ? 'Sauté, aucun point' : d.v != null ? 'Total entré à la main' : d.c.length === 7 ? 'Flip 7 ! Bonus de 15 inclus' : d.c.includes(0) ? `Le Zéro : 0 point sans Flip 7 (${d.c.length} sur 7)` : `${d.c.length} carte${d.c.length > 1 ? 's' : ''} numéro sur 7`,
  feuille: d => `<div class="g">${[...Array(14).keys()].map(n => `<button data-n="${n}" aria-pressed="${d.c.includes(n)}" ${d.c.length === 7 && !d.c.includes(n) ? 'disabled' : ''}>${n === 13 && deux13(d) === 2 ? '13×2' : n}</button>`).join('')}</div><div class="g mods">${['-2', '-4', '-6', '-8', '-10', '/2'].map(m => `<button data-m="${m}" aria-pressed="${d.m.includes(m)}">${m === '/2' ? '÷2' : m.replace('-', '−')}</button>`).join('')}</div>`,
  toucher(d, b) {
    const flip = (a, x) => a.includes(x) ? a.filter(y => y !== x) : [...a, x];
    if (b.dataset.m) d.m = flip(d.m, b.dataset.m);
    else { const n = +b.dataset.n; d.c = n === 13 && deux13(d) === 1 && d.c.length < 7 ? [...d.c, 13] : flip(d.c, n); }
  },
};
