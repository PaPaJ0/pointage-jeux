// Calcul des points, sans aucun affichage. Une « main » : {c: cartes, m: modificateurs, v: total tapé, saute}
export const som = a => a.reduce((x, y) => x + y, 0);

// Flip 7 With a Vengeance : ÷2 d'abord (arrondi vers le bas), puis les moins, jamais sous 0, puis +15
export function mainFlip7(h) {
  if (!h || h.saute) return 0;
  if (h.v != null) return h.v;
  const flip = h.c.length === 7;
  if (h.c.includes(0) && !flip) return 0;
  let n = som(h.c);
  if (h.m.includes('/2')) n = Math.floor(n / 2);
  return Math.max(0, n + som(h.m.filter(x => x !== '/2').map(Number))) + (flip ? 15 : 0);
}
export const mainSimple = h => !h ? 0 : h.v ?? som(h.c || []);

// Une manche r = {h: {idJoueur: main}, ferme: idJoueur}. Retourne {idJoueur: points}
const manche = calc => r => Object.fromEntries(Object.entries(r.h).map(([i, h]) => [i, calc(h)]));
export const mancheFlip7 = manche(mainFlip7);
export const mancheLibre = manche(mainSimple);
// Skyjo : qui ferme sans avoir, seul, le plus bas double ses points s'ils sont positifs
export function mancheSkyjo(r) {
  const p = mancheLibre(r), f = r.ferme;
  if (f in p && p[f] > 0 && Object.keys(p).some(i => i !== f && p[i] <= p[f])) p[f] *= 2;
  return p;
}
export const totaux = (rounds, calc, ids) => {
  const t = Object.fromEntries(ids.map(i => [i, 0]));
  for (const r of rounds) { const p = calc(r); for (const i of ids) t[i] += p[i] || 0; }
  return t;
};
// La partie finit quand un total atteint le but ; une égalité en tête fait rejouer une manche
export function fin(t, haut, but) {
  const v = Object.values(t);
  if (!but || !v.some(x => x >= but)) return { gagnant: null, egalite: false };
  const m = haut ? Math.max(...v) : Math.min(...v), tete = Object.keys(t).filter(i => t[i] === m);
  return { gagnant: tete.length === 1 ? tete[0] : null, egalite: tete.length > 1 };
}
