import { mancheLibre } from '../regles.js';
import { tete, bas, av, vt, N, esc, classes, rang, victoires, signe } from '../commun.js';
export default {
  id: 'libre', titre: 'Jeu libre', sous: "Tape juste les totaux", calc: mancheLibre, direct: true,
  get haut() { return true; }, but: o => +o.but || 0,
  cellule: (r, i, p) => signe(p[i]), manque: () => '',
  regles: `<p>Pour compter n'importe quel jeu qui n'a pas encore son écran.</p><h3>Comment faire</h3><ol><li>Ouvre « Réglages du jeu » et donne-lui un nom.</li><li>Choisis si le plus haut ou le plus bas total gagne.</li><li>Entre la limite de points, ou laisse vide.</li><li>À chaque manche, tape les points de chacun, puis « Terminer la manche ». Une case vide compte pour 0.</li></ol><p>Le bouton ± sert aux points négatifs.</p>`,
  vue(c) {
    const o = c.g.opts;
    c.reglages = `<details ${o.ouvert ? 'open' : ''}><summary>Réglages du jeu</summary><label for="ln">Nom du jeu</label><input id="ln" data-opt="nom" maxlength="20" autocomplete="off" placeholder="Jeu libre" value="${esc(o.nom || '')}"><p>Qui gagne ?</p><div class="rang"><button class="b" data-a="sens" data-v="haut" aria-pressed="${c.haut}">Le plus haut</button><button class="b" data-a="sens" data-v="bas" aria-pressed="${!c.haut}">Le plus bas</button></div><label for="lb">La partie finit à (vide : pas de limite)</label><input id="lb" data-opt="but" inputmode="numeric" maxlength="6" autocomplete="off" value="${esc(o.but || '')}"></details>`;
    return tete(c, o.but ? 'fin à ' + esc(o.but) : '') + `<section class="feuillet">${classes(c).map((i, n) => { const h = c.g.cur.h[i]; return `<div class="ligne ${c.g.rounds.length && !n ? 'un' : ''}" style="${vt(i)}">${av(i)}<label for="p${i}"><b class="nom">${N(i)}</b><small>${[c.g.rounds.length ? n ? rang(c.t, i, c.haut) + 'e' : 'En tête' : '', victoires(c, i)].filter(Boolean).join(', ')}</small></label><span class="num t">${signe(c.t[i])}</span>${c.gagnant ? '' : `<button class="pm" data-a="pm" data-i="${i}" aria-label="Changer le signe">±</button><input id="p${i}" data-pts="${i}" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="0" value="${h ? h.v : ''}">`}</div>`; }).join('')}</section>` + bas(c);
  },
};
