// Morceaux d'écran partagés par les jeux
import { nom } from './donnees.js';
export const $ = i => document.getElementById(i);
export const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const N = id => esc(nom(id));
export const signe = n => n < 0 ? '−' + -n : '' + n;
export const s = n => n > 1 ? 's' : '';
export const rang = (t, i, haut) => 1 + Object.values(t).filter(x => haut ? x > t[i] : x < t[i]).length;
export const classes = c => [...c.ids].sort((a, b) => c.haut ? c.t[b] - c.t[a] : c.t[a] - c.t[b]);
export const victoires = (c, i) => c.g.wins[i] ? `${c.g.wins[i]} victoire${s(c.g.wins[i])}` : '';
export const tete = (c, but) => `<header><button class="b retour" data-a="accueil" aria-label="Retour aux jeux">‹</button><div><h1>${c.titre}</h1><span>${
  c.g.edit !== null ? 'Correction, manche ' + (c.g.edit + 1) : c.gagnant ? 'Partie terminée' : c.egalite ? 'Égalité, on rejoue !' : `Manche ${c.g.rounds.length + 1}${but ? ', ' + but : ''}`
}</span></div><button class="b aide" data-a="regles" aria-label="Règles du jeu">?</button><button class="b" data-a="joueurs">Joueurs</button></header>` + (c.gagnant ? `<section class="gagne"><h2>${N(c.gagnant)} gagne !</h2><p>${signe(c.t[c.gagnant])} points en ${c.g.rounds.length} manche${s(c.g.rounds.length)}</p><button class="gros" data-a="nouvelle">Nouvelle partie</button></section>` : '');
export function bas(c) {
  const { g, ids } = c, ed = g.edit !== null;
  const manque = c.manque;
  const action = c.gagnant ? '' : `<button class="gros" id="ok" data-a="terminer" ${manque ? 'disabled' : ''}>${manque || (ed ? 'Enregistrer la correction' : 'Terminer la manche')}</button>` +
    (ed ? '<div class="rang"><button class="b" data-a="annuler">Annuler</button><button class="b" data-a="supprimer">Supprimer cette manche</button></div>' : '');
  const hist = g.rounds.length ? `<section class="hist"><h2>Manches jouées</h2><p>Touche le numéro d'une manche pour la corriger.</p><div class="defile"><table style="min-width:${44 + 58 * ids.length}px"><thead><tr><th></th>${ids.map(i => `<th>${N(i)}</th>`).join('')}</tr></thead><tbody>${
    g.rounds.map((r, k) => { const p = c.calc(r); return `<tr><td><button class="b" data-a="corriger" data-k="${k}" aria-label="Corriger la manche ${k + 1}">${k + 1}</button></td>${ids.map(i => `<td>${r.h[i] ? c.cellule(r, i, p) : '–'}</td>`).join('')}</tr>`; }).reverse().join('')
  }</tbody></table></div></section>` : '';
  const neuf = g.rounds.length && !c.gagnant ? `<div class="rang fin">${c.sur ? '<button class="b danger" data-a="nouvelle">Oui, effacer la partie</button><button class="b" data-a="non">Non</button>' : '<button class="b" data-a="demander">Nouvelle partie</button>'}</div>` : '';
  return action + (c.reglages || '') + hist + neuf;
}
