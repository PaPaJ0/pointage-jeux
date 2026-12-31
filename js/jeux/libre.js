import { mancheLibre } from '../regles.js';
import { tete, bas, N, esc, classes, rang, victoires, signe } from '../commun.js';
export default {
  id: 'libre', titre: 'Jeu libre', sous: "N'importe quel jeu, tu tapes les totaux", calc: mancheLibre, direct: true,
  get haut() { return true; }, but: o => +o.but || 0,
  cellule: (r, i, p) => signe(p[i]), manque: () => '',
  vue(c) {
    const o = c.g.opts;
    c.reglages = `<details ${o.ouvert ? 'open' : ''}><summary>Réglages du jeu</summary><label for="ln">Nom du jeu</label><input id="ln" data-opt="nom" maxlength="20" autocomplete="off" placeholder="Jeu libre" value="${esc(o.nom || '')}"><p>Qui gagne ?</p><div class="rang"><button class="b" data-a="sens" data-v="haut" aria-pressed="${c.haut}">Le plus haut</button><button class="b" data-a="sens" data-v="bas" aria-pressed="${!c.haut}">Le plus bas</button></div><label for="lb">La partie finit à (vide : pas de limite)</label><input id="lb" data-opt="but" inputmode="numeric" maxlength="6" autocomplete="off" value="${esc(o.but || '')}"></details>`;
    return tete(c, o.but ? 'fin à ' + esc(o.but) : '') + `<section class="feuillet">${classes(c).map(i => { const h = c.g.cur.h[i]; return `<div class="ligne"><span class="num rk">${c.g.rounds.length ? rang(c.t, i, c.haut) : ''}</span><label for="p${i}"><b>${N(i)}</b><small>${victoires(c, i)}</small></label><span class="num t">${signe(c.t[i])}</span>${c.gagnant ? '' : `<button class="pm" data-a="pm" data-i="${i}" aria-label="Changer le signe">±</button><input id="p${i}" data-pts="${i}" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="0" value="${h ? h.v : ''}">`}</div>`; }).join('')}</section>` + bas(c);
  },
};
