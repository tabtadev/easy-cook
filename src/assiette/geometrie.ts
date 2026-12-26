// Outils de tracé : hasard répétable, formes SVG et points bien répartis.
import type { Couche } from "./couches";

export interface Forme { d: string; f?: string; s?: string; w?: number; o?: number }
/** Reçoit la zone à remplir et une source de hasard, rend des tracés du fond vers le dessus. */
export type Dessin = (z: { x: number; y: number; r: number; n: number; c: Couche }, h: () => number) => Forme[];

export function alea(graine: string) { // mulberry32
  let a = 2166136261;
  for (const ch of graine) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f1 = (n: number) => String(Math.round(n * 10) / 10);
export const pt = (x: number, y: number) => `${f1(x)} ${f1(y)}`;
export const ell = (x: number, y: number, rx: number, ry = rx, a = 0) => {
  const dx = rx * Math.cos(a), dy = rx * Math.sin(a), k = `A${f1(rx)} ${f1(ry)} ${f1((a * 180) / Math.PI)} 1 0 `;
  return `M${pt(x - dx, y - dy)}${k}${pt(x + dx, y + dy)}${k}${pt(x - dx, y - dy)}Z`;
};
export const trait = (x: number, y: number, l: number, a: number) => {
  const dx = (l / 2) * Math.cos(a), dy = (l / 2) * Math.sin(a);
  return `M${pt(x - dx, y - dy)}L${pt(x + dx, y + dy)}`;
};
/** Contour fermé et lisse passant par des points (Catmull-Rom). */
export const lisse = (p: [number, number][]) => p.reduce((d, _, i) => {
  const n = p.length, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
  return d + `C${pt(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)} ${pt(c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)} ${pt(c[0], c[1])}`;
}, `M${pt(p[0][0], p[0][1])}`) + "Z";
/** Place un tracé dessiné autour de zéro. */
export const placer = (pts: [number, number][], x: number, y: number, a: number, k = 1): [number, number][] =>
  pts.map(([u, v]) => [x + k * (u * Math.cos(a) - v * Math.sin(a)), y + k * (u * Math.sin(a) + v * Math.cos(a))]);
export const droit = (p: [number, number][]) => "M" + p.map(([x, y]) => pt(x, y)).join("L") + "Z";

export const entre = (h: () => number, a: number, b: number) => a + (b - a) * h();
export const tache = (h: () => number, x: number, y: number, rx: number, ry = rx, jeu = 0.1, n = 9, a = 0) =>
  lisse(placer(Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * Math.PI, k = 1 + (h() - 0.5) * 2 * jeu; return [rx * k * Math.cos(t), ry * k * Math.sin(t)]; }), x, y, a));
/** Points bien répartis dans un disque. */
export function semer(h: () => number, n: number, x: number, y: number, r: number): [number, number][] {
  const out: [number, number][] = [];
  while (out.length < n) {
    let mieux: [number, number] = [x, y], loin = -1;
    for (let i = 0; i < 9; i++) {
      const t = h() * 2 * Math.PI, d = r * Math.sqrt(h()), p: [number, number] = [x + d * Math.cos(t), y + d * Math.sin(t)];
      const m = Math.min(1e9, ...out.map((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2));
      if (m > loin) { loin = m; mieux = p; }
    }
    out.push(mieux);
  }
  return out;
}
export const lots = <T,>(l: T[], n: number) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, (i + 1) * n));
