// Dessine un plat vu de dessus à partir de ses ingrédients. Le résultat est une simple liste de tracés,
// utilisable à l'écran comme dans le PDF. Le hasard part de l'identifiant du plat : même plat, même dessin.

import { ALIMENTS } from "./aliments";
import { alea, ell, entre, f1, placer, pt, type Dessin, type Forme } from "./geometrie";
import { MONTAGES } from "./montages";

export type { Forme };
export type Support = "assiette" | "bol" | "poele" | "planche";
export interface Couche {
  t: string;
  /** Couleur ou aliment. */
  c?: string;
  n?: number;
  /** Centre, par rapport au milieu du plat, et rayon de la zone. */
  x?: number; y?: number; r?: number;
  zone?: number;
  taille?: number;
}

const IVOIRE = "#FFFFFF", COBALT = "#1F36C7";
function vaisselle(s: Support, h: () => number): Forme[] {
  const ombre: Forme = { d: ell(206, 212, 186), f: "#0A0E2E", o: 0.2 };
  if (s === "bol") return [ombre, { d: ell(200, 200, 186), f: "#D63B2A" }, { d: ell(200, 200, 172), f: IVOIRE }, { d: ell(200, 200, 153), f: "#EDF1FA" }, { d: "M72 122A150 150 0 0 1 134 66", s: "#FFFFFF", w: 7, o: 0.9 }];
  if (s === "poele") return [
    { d: "M300 306L372 378", s: "#0A0E2E", w: 46, o: 0.2 }, { d: ell(196, 204, 172), f: "#0A0E2E", o: 0.2 },
    { d: "M296 296L366 366", s: "#D99708", w: 42 }, { d: "M296 292L366 362", s: "#F6B417", w: 36 }, { d: ell(364, 361, 8), f: "#8A5E00" },
    { d: ell(190, 190, 172), f: "#D99708" }, { d: ell(190, 188, 169), f: "#F6B417" }, { d: ell(190, 190, 152), f: "#2B2E45" }, { d: ell(190, 190, 140), f: "#383C57" }];
  if (s === "planche") {
    const c = (k: number, o = 0) => { // rectangle à coins ronds, un peu de travers
      const [w, l, e] = [176 * k, 158 * k, 26], q = (u: number, v: number) => pt(...placer([[u, v]], 200, 200 + o, -0.05)[0]);
      return `M${q(-w + e, -l)}L${q(w - e, -l)}Q${q(w, -l)} ${q(w, -l + e)}L${q(w, l - e)}Q${q(w, l)} ${q(w - e, l)}L${q(-w + e, l)}Q${q(-w, l)} ${q(-w, l - e)}L${q(-w, -l + e)}Q${q(-w, -l)} ${q(-w + e, -l)}Z`;
    };
    return [{ d: c(1.02, 12), f: "#0A0E2E", o: 0.2 }, { d: c(1), f: "#B97B3B" }, { d: c(0.975, -3), f: "#DDA968" }, { d: Array.from({ length: 9 }, (_, i) => { const y = 66 + i * 33 + entre(h, -6, 6); return `M40 ${f1(y + 8)}C130 ${f1(y - entre(h, 4, 14))} 260 ${f1(y + entre(h, 4, 14))} 360 ${f1(y - 8)}`; }).join(""), s: "#C68F4E", w: 2.6, o: 0.8 }];
  }
  return [ombre, { d: ell(200, 200, 186), f: COBALT }, { d: ell(200, 200, 174), f: IVOIRE }, { d: ell(200, 200, 143), f: "#EDF1FA" }, { d: ell(200, 200, 138), f: "#F8FAFE" }, { d: "M58 138A158 158 0 0 1 116 66", s: "#DCE4F6", w: 5 }];
}

const DESSINS: Record<string, Dessin> = { ...ALIMENTS, ...MONTAGES };

export interface Tableau { vaisselle: Forme[]; plat: Forme[]; transform: string }
const cache = new Map<string, Tableau>();
export function dessiner(id: string, support: Support, couches: Couche[]): Tableau {
  const deja = cache.get(id);
  if (deja) return deja;
  const h = alea(id), centre = support === "poele" ? 190 : 200;
  const fond = vaisselle(support, h), plat = couches.flatMap((c) => {
    const agr = c.t === "agrume";
    return DESSINS[c.t]({ x: centre + (agr ? 0 : c.x ?? 0), y: centre + (agr ? 0 : c.y ?? 0), r: c.r ?? 112, n: c.n ?? 12, c }, h);
  }).filter((f) => f.d);
  // la nourriture remplit un peu plus l'assiette que ses coordonnées
  const k = { assiette: 1.14, bol: 1.16, poele: 1.04, planche: 1 }[support], o = centre * (1 - k);
  const dessin = { vaisselle: fond, plat, transform: `translate(${o.toFixed(1)}, ${o.toFixed(1)}) scale(${k})` };
  cache.set(id, dessin);
  return dessin;
}
export const DESSINS_CONNUS = Object.keys(DESSINS);
