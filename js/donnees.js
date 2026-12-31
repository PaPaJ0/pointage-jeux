// Tout est gardé dans ce navigateur seulement. Rien n'est envoyé ailleurs.
const CLE = 'pointage-jeux';
export const COULEURS = ['#1769aa', '#d6336c', '#d9660a', '#7b3fc4', '#2b8a3e', '#0b8793', '#8a5a00', '#c5281c', '#4b5563', '#a21caf'];
// mêmes joueurs, teintes vives pour le fond noir
const VIVES = ['#6cb2ff', '#ff8fc0', '#ffa24d', '#bd93ff', '#7be08a', '#4fdccf', '#e6bd6a', '#ff8374', '#c2c8d4', '#f08cf5'];
export let S = { v: 1, joueurs: [], jeux: {} };
try { const x = JSON.parse(localStorage.getItem(CLE)); if (x && Array.isArray(x.joueurs) && x.jeux) S = x; } catch (e) {}
export const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
export const vide = () => ({ h: {}, ferme: null });
export const jeu = id => S.jeux[id] ??= { rounds: [], cur: vide(), edit: null, stash: null, off: {}, wins: {}, opts: {} };
export const actifs = g => S.joueurs.filter(j => !g.off[j.id]).map(j => j.id);
export const nom = id => { const k = S.joueurs.findIndex(j => j.id === id); return k < 0 ? '?' : S.joueurs[k].n.trim() || 'Joueur ' + (k + 1); };
export const couleur = id => VIVES[Math.max(0, COULEURS.indexOf(S.joueurs.find(j => j.id === id)?.c))];
export function ajouter(jeuId) {
  const j = { id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: '', c: COULEURS.find(c => !S.joueurs.some(x => x.c === c)) || COULEURS[S.joueurs.length % COULEURS.length] };
  S.joueurs.push(j);
  // un invité ajouté pendant une partie n'entre pas dans les autres parties en cours
  for (const [id, g] of Object.entries(S.jeux)) if (id !== jeuId && g.rounds.length) g.off[j.id] = true;
  return j.id;
}
export function retirer(id) {
  S.joueurs = S.joueurs.filter(j => j.id !== id);
  for (const g of Object.values(S.jeux)) for (const r of [g.cur, g.stash]) if (r) { delete r.h[id]; if (r.ferme === id) r.ferme = null; }
}
