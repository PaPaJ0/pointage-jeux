// Morceaux d'écran partagés par les jeux
import { nom, couleur } from './donnees.js';
export const $ = i => document.getElementById(i);
export const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const N = id => esc(nom(id));
export const signe = n => n < 0 ? '−' + -n : '' + n;
export const s = n => n > 1 ? 's' : '';
export const rang = (t, i, haut) => 1 + Object.values(t).filter(x => haut ? x > t[i] : x < t[i]).length;
export const classes = c => [...c.ids].sort((a, b) => c.haut ? c.t[b] - c.t[a] : c.t[a] - c.t[b]);
export const victoires = (c, i) => c.g.wins[i] ? `${c.g.wins[i]} victoire${s(c.g.wins[i])}` : '';
export const av = id => `<span class="av" style="--c:${couleur(id)}" aria-hidden="true">${esc([...nom(id)][0].toUpperCase())}</span>`;
// nom de transition : la carte d'un joueur glisse vers sa nouvelle position
export const vt = id => `view-transition-name:v${id};--c:${couleur(id)}`;
const IC = { retour: '<path d="M15 5l-7 7 7 7"/>', regles: '<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.01"/>', joueurs: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c2 .8 3.2 2.7 3.5 5.500"/>' };
export const rond = (a, i, l) => `<button class="rond" data-a="${a}" aria-label="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg></button>`;
export const tete = (c, but) => `<header>${rond('accueil', 'retour', 'Retour aux jeux')}<div><h1 class="nom">${c.titre}</h1><span>${
  c.g.edit !== null ? 'Correction, manche ' + (c.g.edit + 1) : c.gagnant ? 'Partie terminée' : c.egalite ? 'Égalité, on rejoue !' : `Manche ${c.g.rounds.length + 1}${but ? ', ' + but : ''}`
}</span></div>${rond('regles', 'regles', 'Règles du jeu')}${rond('joueurs', 'joueurs', 'Joueurs')}</header>` + (c.gagnant ? `<section class="gagne"><h2>${N(c.gagnant)} gagne !</h2><p>${signe(c.t[c.gagnant])} points en ${c.g.rounds.length} manche${s(c.g.rounds.length)}</p></section>` : '');
export function bas(c) {
  const { g, ids } = c, ed = g.edit !== null, manque = c.manque;
  const quai = `<div class="quai"><div>${c.gagnant ? '<button class="gros" data-a="nouvelle">Nouvelle partie</button>' : `${ed ? '<button class="b" data-a="annuler">Annuler</button>' : ''}<button class="gros" id="ok" data-a="terminer" ${manque ? 'disabled' : ''}>${manque || (ed ? 'Enregistrer' : 'Terminer la manche')}</button>`}</div></div>`;
  const suppr = ed ? '<div class="rang"><button class="b" data-a="supprimer">Supprimer cette manche</button></div>' : '';
  const hist = g.rounds.length ? `<section class="hist"><h2>Manches jouées</h2><p>Touche un numéro pour corriger la manche.</p><div class="defile"><table style="min-width:${44 + 54 * ids.length}px"><thead><tr><th></th>${ids.map(i => `<th>${N(i)}</th>`).join('')}</tr></thead><tbody>${
    g.rounds.map((r, k) => { const p = c.calc(r); return `<tr><td><button class="b" data-a="corriger" data-k="${k}" aria-label="Corriger la manche ${k + 1}">${k + 1}</button></td>${ids.map(i => `<td>${r.h[i] ? c.cellule(r, i, p) : '–'}</td>`).join('')}</tr>`; }).reverse().join('')
  }</tbody></table></div></section>` : '';
  const neuf = g.rounds.length && !c.gagnant ? `<div class="rang fin">${c.sur ? '<button class="b danger" data-a="nouvelle">Oui, effacer la partie</button><button class="b" data-a="non">Non</button>' : '<button class="b" data-a="demander">Nouvelle partie</button>'}</div>` : '';
  return suppr + (c.reglages || '') + hist + neuf + quai;
}
