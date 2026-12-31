// Tout est gardé dans ce navigateur seulement. Rien n'est envoyé ailleurs.
const CLE = 'pointage-jeux';
export const COULEURS = ['#1769aa', '#d6336c', '#d9660a', '#7b3fc4', '#2b8a3e', '#0b8793', '#8a5a00', '#c5281c', '#4b5563', '#a21caf'];
// mêmes joueurs, teintes vives pour le fond noir
const VIVES = ['#6cb2ff', '#ff8fc0', '#ffa24d', '#bd93ff', '#7be08a', '#4fdccf', '#e6bd6a', '#ff8374', '#c2c8d4', '#f08cf5'];
export let S = { v: 1, joueurs: [], jeux: {} };
try { const x = JSON.parse(localStorage.getItem(CLE)); if (x && Array.isArray(x.joueurs) && x.jeux) S = x; } catch (e) {}
export const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
// Sauvegarde en texte : on reconstruit tout, champ par champ, sans rien garder d'inconnu
export const sauvegarde = () => JSON.stringify(S);
export function restaurer(texte) {
  let x; try { x = JSON.parse(texte.trim()); } catch (e) { return false; }
  if (!x || !Array.isArray(x.joueurs) || !x.jeux || typeof x.jeux !== 'object') return false;
  const ok = i => typeof i === 'string' && /^j[a-z0-9]{1,24}$/.test(i), n = v => Number.isFinite(v) ? v : 0, o = v => v && typeof v === 'object' ? v : {};
  const joueurs = x.joueurs.filter(j => j && ok(j.id)).map(j => ({ id: j.id, n: String(j.n ?? '').slice(0, 16), c: COULEURS.includes(j.c) ? j.c : COULEURS[0] }));
  if (!joueurs.length) return false;
  const main = h => ({ c: Array.isArray(h.c) ? h.c.map(n) : [], m: Array.isArray(h.m) ? h.m.filter(m => /^(-\d+|\/2)$/.test(m)) : [], v: Number.isFinite(h.v) ? h.v : null, saute: !!h.saute });
  const manche = r => ({ h: Object.fromEntries(Object.entries(o(r?.h)).filter(([i, h]) => ok(i) && h).map(([i, h]) => [i, main(h)])), ferme: ok(r?.ferme) ? r.ferme : null });
  const jeux = {};
  for (const id of ['flip7', 'skyjo', 'paquets', 'libre']) {
    const g = x.jeux[id]; if (!g) continue;
    const rounds = Array.isArray(g.rounds) ? g.rounds.map(manche) : [], corrige = Number.isInteger(g.edit) && g.edit >= 0 && g.edit < rounds.length, p = o(g.opts);
    jeux[id] = { rounds, cur: manche(g.cur), edit: corrige ? g.edit : null, stash: corrige && g.stash ? manche(g.stash) : null,
      off: Object.fromEntries(Object.entries(o(g.off)).filter(([i, v]) => ok(i) && v).map(([i]) => [i, true])),
      wins: Object.fromEntries(Object.entries(o(g.wins)).filter(([i]) => ok(i)).map(([i, v]) => [i, n(v)])),
      opts: { ...(p.nom && { nom: String(p.nom).slice(0, 20) }), ...(p.but && { but: String(+p.but || '') }), ...(p.sens === 'bas' && { sens: 'bas' }) } };
  }
  S = { v: 1, joueurs, jeux }; garder(); return true;
}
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
