// Les aliments qu'on pose un par un dans le plat.
import { C, SAUCES, VERTS } from "./couleurs";
import { droit, ell, entre, f1, lisse, lots, placer, pt, semer, tache, trait, type Dessin, type Forme } from "./geometrie";

function grains(h: () => number, z: { x: number; y: number; r: number }, fond: string, bord: string, tons: string[], l: number, w: number, densite: number): Forme[] {
  const tas = tache(h, z.x, z.y, z.r, z.r * 0.96, 0.05, 12), pts = semer(h, Math.min(230, Math.round((z.r * z.r) / densite)), z.x, z.y, z.r * 0.93);
  return [{ d: tas, f: fond, s: bord, w: 5 }, ...tons.map((s, i) => ({ d: pts.filter((_, k) => k % tons.length === i).map(([x, y]) => trait(x, y, l, h() * Math.PI)).join(""), s, w }))];
}
function brins(h: () => number, z: { x: number; y: number; r: number }, sombre: string, clair: string, w: number, jeu: number): Forme[] {
  const arc = () => {
    const r = z.r * Math.sqrt(entre(h, 0.03, 1)), t = h() * 2 * Math.PI, b = t + entre(h, 1.1, 2.7), cx = z.x + entre(h, -jeu, jeu), cy = z.y + entre(h, -jeu, jeu);
    return `M${pt(cx + r * Math.cos(t), cy + r * Math.sin(t))}A${f1(r)} ${f1(r)} 0 ${b - t > Math.PI ? 1 : 0} 1 ${pt(cx + r * Math.cos(b), cy + r * Math.sin(b))}`;
  };
  const out: Forme[] = [{ d: tache(h, z.x, z.y, z.r, z.r, 0.04), f: sombre }];
  for (let i = 0; i < 9; i++) { const d = Array.from({ length: 9 }, arc).join(""); out.push({ d, s: sombre, w: w + 2.6 }, { d, s: clair, w }); }
  return out;
}
/** Bâtonnets superposés : un trait sombre, un trait clair, un reflet. */
function tiges(l: string[], [sombre, ton, reflet]: string[], w: number, par = 3): Forme[] {
  return lots(l, par).flatMap((x) => { const d = x.join(""); return [{ d, s: sombre, w: w + 3 }, { d, s: ton, w }, { d, s: reflet, w: w * 0.28, o: 0.75 }]; });
}
const agrume = (x: number, y: number, r: number, c: string): Forme[] => {
  const [o, m, l] = C[c];
  const quartiers = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * Math.PI + 0.2; return droit([[x + 4 * Math.cos(a + 0.4), y + 4 * Math.sin(a + 0.4)], [x + r * 0.76 * Math.cos(a + 0.1), y + r * 0.76 * Math.sin(a + 0.1)], [x + r * 0.8 * Math.cos(a + 0.39), y + r * 0.8 * Math.sin(a + 0.39)], [x + r * 0.76 * Math.cos(a + 0.69), y + r * 0.76 * Math.sin(a + 0.69)]]); }).join("");
  return [{ d: ell(x + 2, y + 4, r), f: "#1B1E3A", o: 0.18 }, { d: ell(x, y, r), f: o }, { d: ell(x, y, r * 0.89), f: "#FFFBEA" }, { d: quartiers, f: m }, { d: ell(x - r * 0.3, y - r * 0.34, r * 0.13, r * 0.07, -0.7), f: l }];
};

/** Fond, bord, puis les tons des grains. */
const RIZ: Record<string, string[]> = {
  blanc: ["#F8F3E4", "#E2D5B6", "#FFFFFF", "#EADFC4", "#FFFDF6"], rizSoya: ["#D9AE6B", "#B9853F", "#EBCB92", "#C99A52", "#F3DCB0"],
  rizTomate: ["#E08A45", "#B85A22", "#F4B070", "#D9743A", "#FBD0A0"], orzo: ["#EFC98A", "#D09A4C", "#FBE9B8", "#DDB468", "#FFF6D8"],
};

export const ALIMENTS: Record<string, Dessin> = {
  riz: (z, h) => { const [fond, bord, ...tons] = RIZ[z.c.c ?? "blanc"]; return grains(h, z, fond, bord, tons, 9, z.c.c === "orzo" ? 6 : 4.4, z.c.c === "orzo" ? 110 : 79); },
  semoule: (z, h) => grains(h, { ...z, r: 124 }, "#EFCB72", "#D3A646", ["#F9E2A0", "#DDB04E", "#FFF0C4"], 1.5, 4.2, 66),
  spaghettis: (z, h) => brins(h, { ...z, r: z.c.r ?? 112 }, "#D8A744", "#F7DA8C", 5.4, 16),
  nouilles: (z, h) => brins(h, { ...z, r: 116 }, "#A86A24", "#E3AC55", 6.4, 26),
  sauce: (z, h) => {
    const [sombre, ton] = SAUCES[z.c.c ?? "tomate"], r = z.c.r ?? 116;
    return [{ d: tache(h, z.x, z.y, r, r * 0.95, 0.06, 11), f: ton, s: sombre, w: 4 }, { d: `M${pt(z.x - r * 0.62, z.y - r * 0.32)}Q${pt(z.x - r * 0.44, z.y - r * 0.7)} ${pt(z.x - r * 0.05, z.y - r * 0.74)}`, s: "#FFFFFF", w: 5, o: 0.32 }];
  },
  pennes: (z, h) => {
    const t = z.c.c === "pesto" ? ["#8E9A3A", "#DCCB6B", "#F4ECB4"] : ["#C8953B", "#F3CF77", "#FDEDBE"], p = semer(h, z.n, z.x, z.y, 104).map(([x, y]) => ({ x, y, a: h() * Math.PI }));
    return lots(p, 7).flatMap((l) => { const d = l.map((k) => trait(k.x, k.y, 24, k.a)).join(""); return [{ d, s: t[0], w: 16 }, { d, s: t[1], w: 12.5 }, { d, s: t[2], w: 3 }, { d: l.map((k) => ell(k.x + 17 * Math.cos(k.a), k.y + 17 * Math.sin(k.a), 2.6, 5, k.a)).join(""), f: t[0] }]; });
  },
  macaronis: (z, h) => {
    const p = semer(h, z.n, z.x, z.y, 108).map(([x, y]) => { const a = h() * 6.28; return `M${pt(x + 12 * Math.cos(a), y + 12 * Math.sin(a))}A12 12 0 0 1 ${pt(x + 12 * Math.cos(a + 2.3), y + 12 * Math.sin(a + 2.3))}`; });
    return tiges(p, ["#8E5A1E", "#D99B45", "#F6CF8C"], 10, 9);
  },
  gnocchis: (z, h) => semer(h, z.n, z.x, z.y, 104).flatMap(([x, y]) => {
    const a = h() * Math.PI;
    return [{ d: ell(x + 1.5, y + 3, 18, 13, a), f: "#A4401F", o: 0.45 }, { d: ell(x, y, 17, 12, a), f: "#F9E4AC" }, { d: [-7, 0, 7].map((k) => trait(x + k * Math.cos(a), y + k * Math.sin(a), 15, a + 1.35)).join(""), s: "#DDBB6C", w: 2 }];
  }),
  patates: (z, h) => semer(h, z.n, z.x, z.y, z.c.r ? z.r : 96).flatMap(([x, y]) => {
    const r = entre(h, 20, 26), a = h() * 3;
    return [{ d: tache(h, x + 1.5, y + 3, r + 1, r * 0.82, 0.12, 6, a), f: "#A8671A" }, { d: tache(h, x, y, r, r * 0.8, 0.12, 6, a), f: "#EFB43C" }, { d: tache(h, x - 2, y - 3, r * 0.66, r * 0.5, 0.14, 6, a), f: "#FBDB84" }];
  }),
  frites: (z, h) => tiges(semer(h, z.n, z.c.n === 18 ? z.x + 62 : z.x, z.c.n === 18 ? z.y + 58 : z.y, z.c.n === 18 ? 58 : 84).map(([x, y]) => trait(x, y, entre(h, 48, 70), h() * Math.PI)), ["#B9771C", "#F2B93F", "#FDE29A"], 9.5),
  pilons: (z, h) => {
    const n = z.c.n ?? 3, places = n === 2 ? [[-26, -16, 0.5], [38, 26, 2.5]] : [[-46, -30, 0.55], [48, -34, 2.3], [4, 50, -0.5]];
    return places.flatMap(([dx, dy, a]) => {
      const x = z.x + dx, y = z.y + dy, q = (u: number, v: number) => placer([[u, v]], x, y, a)[0], viande = (k: number, o = 0) => lisse(placer([[-44, 0], [-30, -25], [2, -29], [30, -15], [47, -4], [47, 6], [28, 16], [0, 28], [-32, 24]], x + o, y + o * 1.6, a, k));
      const [b1, b2] = [q(38, 0), q(72, 0)], [k1, k2] = [q(75, -6), q(75, 6)];
      return [{ d: viande(1.04, 3), f: "#1B1E3A", o: 0.2 }, { d: `M${pt(...b1)}L${pt(...b2)}`, s: "#EFE3C8", w: 11 }, { d: ell(k1[0], k1[1], 7.5) + ell(k2[0], k2[1], 7.5), f: "#FBF4E2" }, { d: viande(1), f: "#A8551A" }, { d: viande(0.9), f: "#CE7A2C" }, { d: tache(h, ...q(-14, -8), 20, 9, 0.12, 8, a), f: "#EBA858", o: 0.85 }, { d: tache(h, ...q(8, 9), 9, 4, 0.2, 7, a), f: "#7E3A10", o: 0.4 }];
    });
  },
  morceaux: (z, h) => {
    const [o, m, l] = C[z.c.c ?? "poulet"];
    return semer(h, z.n, z.x, z.y, z.c.r ?? 92).flatMap(([x, y]) => { const r = entre(h, 14, 20) * (z.c.taille ?? 1), a = h() * 3; return [{ d: tache(h, x + 1.5, y + 3, r + 1.5, r * 0.8, 0.14, 7, a), f: o }, { d: tache(h, x, y, r, r * 0.74, 0.14, 7, a), f: m }, { d: tache(h, x - 3, y - 3, r * 0.5, r * 0.28, 0.2, 6, a), f: l, o: 0.85 }]; });
  },
  hache: (z, h) => {
    const [o, m, l] = C[z.c.c ?? "boeufHache"], p = semer(h, z.n, z.x, z.y, z.c.r ?? 100).map(([x, y]) => ({ x, y, r: entre(h, 6, 11) }));
    return lots(p, 12).flatMap((k) => [{ d: k.map((b) => tache(h, b.x + 1, b.y + 2, b.r + 1, b.r * 0.9, 0.2, 6)).join(""), f: o }, { d: k.map((b) => tache(h, b.x, b.y, b.r, b.r * 0.8, 0.2, 6)).join(""), f: m }, { d: k.map((b) => ell(b.x - 2, b.y - 2, b.r * 0.35, b.r * 0.2, 0.6)).join(""), f: l }]);
  },
  lanieres: (z, h) => tiges(semer(h, z.n, z.x, z.y, z.c.r ?? 88).map(([x, y]) => { const a = h() * 6.28, l = entre(h, 24, 34), b = entre(h, -16, 16); const [p, m, q] = placer([[-l, 0], [0, b], [l, 0]], x, y, a); return `M${pt(...p)}Q${pt(...m)} ${pt(...q)}`; }), C[z.c.c ?? "oignon"], z.c.c === "oignon" ? 5.5 : 8.5),
  batons: (z, h) => {
    const vert = z.c.c === "haricot", a0 = vert ? -0.5 : 0;
    return tiges(semer(h, z.n, z.x, z.y, z.c.r ?? 84).map(([x, y]) => trait(x, y, vert ? 62 : 46, vert ? a0 + entre(h, -0.3, 0.3) : h() * Math.PI)), C[z.c.c ?? "carotte"], vert ? 7 : 14, vert ? 3 : 1);
  },
  cubes: (z, h) => {
    const [o, m, l] = C[z.c.c ?? "carotte"], k = z.c.taille ?? 9;
    return semer(h, z.n, z.x, z.y, z.c.r ?? 98).flatMap(([x, y]) => { const a = h() * 1.5, c = (e: number, dy = 0) => droit(placer([[-e, -e], [e, -e], [e, e], [-e, e]], x, y + dy, a)); return [{ d: c(k, 2.5), f: o, s: o, w: 3 }, { d: c(k), f: m, s: m, w: 3 }, { d: c(k * 0.45, -1), f: l, s: l, w: 2, o: 0.7 }]; });
  },
  boules: (z, h) => {
    const [o, m, l] = C[z.c.c ?? "tomate"], r = z.c.r ?? 12, p = semer(h, z.n, z.x, z.y, z.c.zone ?? 98);
    return lots(p, 5).flatMap((k) => [{ d: k.map(([x, y]) => ell(x + 1, y + r * 0.2, r * 1.06)).join(""), f: o }, { d: k.map(([x, y]) => ell(x, y, r)).join(""), f: m }, { d: k.map(([x, y]) => ell(x - r * 0.32, y - r * 0.36, r * 0.32, r * 0.2, -0.7)).join(""), f: l }]);
  },
  rondelles: (z, h) => { const d = semer(h, z.n, z.x, z.y, z.c.r ?? 98).map(([x, y]) => ell(x, y, entre(h, 4.6, 7))).join(""); return [{ d, f: "#EEF7D8", s: "#4E9A3A", w: 3.2 }]; },
  tranches: (z, h) => {
    const [o, m, l] = C[z.c.c ?? "concombre"], conc = z.c.c === "concombre";
    const p: [number, number][] = conc ? Array.from({ length: z.n }, (_, i) => [z.x - 22 + i * 13, z.y + 26 - i * 11]) : semer(h, z.n, z.x, z.y, 88);
    return p.flatMap(([x, y]) => { const r = conc ? 21 : 13; return [{ d: ell(x + 1.5, y + 2.5, r), f: "#1B1E3A", o: 0.16 }, { d: ell(x, y, r), f: o }, { d: ell(x, y, r * 0.86), f: m }, { d: conc ? Array.from({ length: 6 }, (_, i) => ell(x + 9 * Math.cos(i * 1.05), y + 9 * Math.sin(i * 1.05), 3, 1.4, i * 1.05)).join("") : ell(x, y, r * 0.42), f: conc ? "#B9DB92" : l }]; });
  },
  rapees: (z, h) => tiges(Array.from({ length: 34 }, () => trait(z.x + entre(h, -34, 34), z.y + entre(h, -20, 20), entre(h, 24, 40), entre(h, -0.7, 0.7))), C.carotte, 3.6, 9),
  brocoli: (z, h) => semer(h, z.n, z.x, z.y, z.c.r ?? 94).flatMap(([x, y]) => {
    const a = h() * 6.28, q = (u: number, v: number) => placer([[u, v]], x, y, a)[0], tetes = Array.from({ length: 7 }, (_, i) => q(-6 + 13 * Math.cos(i * 0.9), 13 * Math.sin(i * 0.9)));
    return [{ d: `M${pt(...q(0, 0))}L${pt(...q(25, 0))}`, s: "#8DBE5E", w: 11 }, { d: tetes.map((t) => ell(t[0] + 1, t[1] + 2.5, 11.5)).join(""), f: "#1F5A2B" }, { d: tetes.map((t) => ell(t[0], t[1], 10)).join("") + ell(...q(-6, 0), 11), f: "#35873F" }, { d: semer(h, 16, ...q(-6, 0), 19).map((t) => ell(t[0], t[1], 2.3)).join(""), f: "#74BC5C" }];
  }),
  asperges: (z) => Array.from({ length: 6 }, (_, i) => i).flatMap((i) => {
    const a = -0.62, o = -92 + i * 17, q = (u: number, v: number) => placer([[u, v]], z.x, z.y, a)[0], l = 92 - (i % 2) * 9, [b, c] = [q(-l, o), q(l - 16, o)];
    return [{ d: `M${pt(...b)}L${pt(...c)}`, s: "#3B6F2E", w: 13 }, { d: `M${pt(...b)}L${pt(...c)}`, s: "#6FAE48", w: 9.5 }, { d: ell(...q(l - 8, o), 17, 7, a), f: "#3F7A3C" }, { d: [-40, 0, 36].map((u) => ell(...q(u, o), 5, 2.6, a + 0.5)).join(""), f: "#3F7A3C" }];
  }),
  saumon: (z) => {
    const a = -0.35, c = (k: number, dy = 0) => lisse(placer([[-80, -30], [-20, -40], [50, -36], [82, -14], [80, 16], [40, 36], [-30, 40], [-82, 26]], z.x + 24, z.y + 22 + dy, a, k));
    return [{ d: c(1.02, 6), f: "#1B1E3A", o: 0.2 }, { d: c(1), f: "#D2622F" }, { d: c(0.92), f: "#F78F64" }, { d: [-52, -26, 0, 26, 50].map((u) => { const [p, m, s] = placer([[u, -30], [u + 16, 0], [u, 30]], z.x + 24, z.y + 22, a); return `M${pt(...p)}Q${pt(...m)} ${pt(...s)}`; }).join(""), s: "#FFD0B5", w: 4 }];
  },
  filetBlanc: (z, h) => {
    const a = -0.3, c = (k: number, dy = 0) => lisse(placer([[-86, -10], [-40, -36], [20, -40], [66, -22], [92, 4], [54, 24], [-10, 36], [-62, 28]], z.x + 26, z.y + 18 + dy, a, k));
    return [{ d: c(1.02, 6), f: "#1B1E3A", o: 0.2 }, { d: c(1), f: "#DDA648" }, { d: c(0.9), f: "#FBF1DA" }, { d: [-40, -8, 24].map((u) => { const [p, m, s] = placer([[u, -24], [u + 14, 0], [u - 2, 24]], z.x + 26, z.y + 18, a); return `M${pt(...p)}Q${pt(...m)} ${pt(...s)}`; }).join(""), s: "#E9D3A4", w: 3.4 }, { d: semer(h, 24, z.x + 26, z.y + 18, 36).map(([x, y]) => ell(x, y, 1.9)).join(""), f: "#D2622F" }];
  },
  oeufs: (z, h) => [[-48, -46], [50, -40], [-42, 52], [54, 52]].slice(0, z.n).flatMap(([dx, dy]) => {
    const x = z.x + dx, y = z.y + dy;
    return [{ d: tache(h, x, y, 37, 34, 0.1, 9), f: "#FFFDF6", s: "#F0D9BE", w: 2.5 }, { d: ell(x + 1, y + 2, 15.5), f: "#D9840E" }, { d: ell(x, y, 14.5), f: "#FBB022" }, { d: ell(x - 5, y - 5, 4.4, 2.6, -0.7), f: "#FFE7A6" }];
  }),
  oeufBrouille: (z, h) => semer(h, z.n, z.x, z.y, 96).flatMap(([x, y]) => [{ d: tache(h, x + 1, y + 2.5, 15, 11, 0.2, 7), f: "#D99A1C" }, { d: tache(h, x, y, 14, 10, 0.2, 7), f: "#FCD04E" }, { d: ell(x - 3, y - 2, 5, 2.6, 0.5), f: "#FFEDA8" }]),
  champignons: (z, h) => semer(h, z.n, z.x, z.y, z.c.r ?? 92).flatMap(([x, y]) => {
    const a = h() * 6.28, k = entre(h, 0.95, 1.2), g = (e: number) => lisse(placer([[-15, 3], [-13, -9], [0, -16], [13, -9], [15, 3], [6, 5], [5, 14], [-5, 14], [-6, 5]], x, y, a, k * e)), [p, m, q] = placer([[-10, 0], [0, -7], [10, 0]], x, y, a, k);
    return [{ d: g(1.14), f: "#8A6239" }, { d: g(1), f: "#F0DEC2" }, { d: `M${pt(...p)}Q${pt(...m)} ${pt(...q)}`, s: "#A57E53", w: 2.6 }];
  }),
  herbes: (z, h) => { const p = semer(h, z.n, z.x, z.y, z.c.r ?? 104); return VERTS.map((f, i) => ({ d: p.filter((_, k) => k % 2 === i).map(([x, y]) => ell(x, y, entre(h, 4, 6.6), 2.5, h() * 3)).join(""), f })); },
  feuilles: (z, h) => Array.from({ length: z.n }, (_, i) => i).flatMap((i) => {
    const a = (i / z.n) * 6.28 + 0.6, d = z.n > 3 ? 70 : 15, x = z.x + d * Math.cos(a), y = z.y + d * Math.sin(a), b = a + entre(h, -0.5, 0.5), f = (k: number) => lisse(placer([[-22, 0], [-8, -11], [10, -9], [25, 0], [10, 9], [-8, 11]], x, y, b, k)), [p, q] = placer([[-16, 0], [18, 0]], x, y, b);
    return [{ d: f(1.08), f: "#1F5A2B" }, { d: f(0.98), f: "#4E9E45" }, { d: `M${pt(...p)}L${pt(...q)}`, s: "#A4D77F", w: 1.8 }];
  }),
  graines: (z, h) => { const d = semer(h, z.n, z.x, z.y, z.c.r ?? 100).map(([x, y]) => ell(x, y, 3.3, 2, h() * 3)).join(""); return [{ d, f: "#FFF4D6", s: "#C99A4C", w: 0.9 }]; },
  neige: (z, h) => { const d = semer(h, z.n, z.x, z.y, z.c.r ?? 100).map(([x, y]) => trait(x, y, entre(h, 3, 8), h() * 3)).join(""); return [{ d, s: "#E3C27C", w: 4.6 }, { d, s: "#FFF8E2", w: 3.4 }]; },
  fondu: (z, h) => semer(h, z.n, z.x, z.y, 88).flatMap(([x, y]) => { const r = entre(h, 20, 30); return [{ d: tache(h, x, y, r, r * 0.8, 0.2, 8), f: "#FCE6A6", s: "#EFC468", w: 2.5 }, { d: tache(h, x + 3, y - 2, r * 0.32, r * 0.2, 0.2, 6), f: "#D9923A", o: 0.75 }]; }),
  filet: (z) => {
    const [o, m] = SAUCES[z.c.c ?? "creme"], x = z.x + (z.c.x == null ? 26 : 0), y = z.y + (z.c.y == null ? -18 : 0), d = Array.from({ length: 6 }, (_, i) => { const u = -56 + i * 21, v = i % 2 ? 42 : -42; return `${i ? "S" : "M"}${i ? `${pt(x + u - 4, y + v)} ` : ""}${pt(x + u + 8, y + v)}`; }).join("");
    return [{ d, s: o, w: 8 }, { d, s: z.c.c === "creme" ? "#FFFFFF" : m, w: 5.4 }];
  },
  agrume: (z) => agrume(z.x + (z.c.x ?? 84), z.y + (z.c.y ?? 82), 29, z.c.c ?? "citron"),
  ramequin: (z, h) => { const x = z.x - 96, y = z.y + 84, [o, m] = SAUCES[z.c.c ?? "salsa"]; return [{ d: ell(x + 3, y + 5, 37), f: "#1B1E3A", o: 0.22 }, { d: ell(x, y, 36), f: "#FFFFFF", s: "#1F36C7", w: 5 }, { d: ell(x, y, 26), f: m, s: o, w: 3 }, { d: semer(h, 9, x, y, 18).map(([u, v]) => ell(u, v, 3)).join(""), f: o }, { d: semer(h, 5, x, y, 17).map(([u, v]) => ell(u, v, 3.4, 1.8, h())).join(""), f: VERTS[1] }]; },
  tortilla: (z, h) => [{ d: ell(z.x + 3, z.y + 6, 134), f: "#1B1E3A", o: 0.18 }, { d: tache(h, z.x, z.y, 133, 131, 0.015, 14), f: "#F6E1B4", s: "#DDB673", w: 4 }, { d: semer(h, 26, z.x, z.y, 118).map(([x, y]) => tache(h, x, y, entre(h, 4, 11), entre(h, 3, 8), 0.25, 7)).join(""), f: "#D59B50", o: 0.55 }],
  tacos: (z, h) => [-1, 0, 1].flatMap((i) => {
    const a = -0.5, [x, y] = placer([[i * 8, i * 78]], z.x, z.y, a)[0], demi = (k: number, dy: number): string => { const p = placer([[-92 * k, dy], [92 * k, dy]], x, y, a); return `M${pt(...p[0])}A${f1(92 * k)} ${f1(66 * k)} ${f1((a * 180) / Math.PI)} 0 0 ${pt(...p[1])}Z`; };
    const [fonce, clair] = { haricotNoir: ["#1C1620", "#443A4A"], poisson: ["#B56A1E", "#F2C06A"] }[z.c.c ?? ""] ?? ["#6B351F", "#A05A38"];
    const bord = (n: number, v: number, jeu: number) => Array.from({ length: n }, (_, k) => placer([[-76 + (152 * k) / (n - 1), v + entre(h, -jeu, jeu)]], x, y, a)[0]);
    return [{ d: demi(1.03, 6), f: "#1B1E3A", o: 0.2 }, { d: demi(1, -12), f: "#D9A24E" }, { d: bord(12, -12, 5).map(([u, v]) => tache(h, u, v, 13, 11, 0.25, 7)).join(""), f: "#6DB24C" }, { d: bord(11, -6, 6).map(([u, v]) => tache(h, u, v, 11, 9, 0.2, 6)).join(""), f: fonce }, { d: bord(10, -9, 7).map(([u, v]) => tache(h, u, v, 7, 6, 0.2, 6)).join(""), f: clair }, { d: bord(9, -8, 8).map(([u, v]) => ell(u, v, 5)).join(""), f: "#FCD04E", s: "#D9970F", w: 1.6 }, { d: bord(6, -11, 6).map(([u, v]) => ell(u, v, 6)).join(""), f: "#E5402D" }, { d: demi(1, 1), f: "#F3C878", s: "#D59B45", w: 3 }, { d: semer(h, 9, ...placer([[0, 26]], x, y, a)[0], 30).map(([u, v]) => ell(u, v, entre(h, 2, 6), 3, h())).join(""), f: "#C98836", o: 0.6 }];
  }),
  pointes: (z, h) => Array.from({ length: 4 }, (_, i) => i).flatMap((i) => {
    const a = (i / 4) * 2 * Math.PI + 0.5, x = z.x + 16 * Math.cos(a), y = z.y + 16 * Math.sin(a), g = (k: number, o = 0) => lisse(placer([[4, 0], [60, -40], [112, -66], [126, -30], [130, 0], [126, 30], [112, 66], [60, 40]], x, y + o, a, k));
    const m = placer([[84, 0]], x, y, a)[0], fuite = [[34, 26], [66, 45], [96, 60]].map((p) => placer([p as [number, number]], x, y, a)[0]);
    return [{ d: g(1, 6), f: "#1B1E3A", o: 0.2 }, { d: fuite.map(([u, v]) => tache(h, u, v, 15, 11, 0.2, 7)).join(""), f: "#FBD25A" }, { d: g(1), f: "#C98836" }, { d: g(0.955), f: "#F2CB84" }, { d: semer(h, 9, m[0], m[1], 40).map(([u, v]) => tache(h, u, v, entre(h, 5, 12), entre(h, 4, 8), 0.25, 7)).join(""), f: "#BE7A2C", o: 0.7 }];
  }),
  burger: (z, h) => {
    const x = z.x - 34, y = z.y - 26, c = placer([[-72, -72], [72, -72], [72, 72], [-72, 72]], x, y, 0.35);
    return [{ d: ell(x + 5, y + 9, 92), f: "#1B1E3A", o: 0.22 }, ...(z.c.c === "joe"
      ? [{ d: tache(h, x, y, 95, 92, 0.09, 17), f: "#8E2F1B", s: "#6B1F12", w: 4 }, { d: Array.from({ length: 26 }, (_, i) => ell(x + 86 * Math.cos(i * 0.242), y + 84 * Math.sin(i * 0.242), entre(h, 5, 9), 6)).join(""), f: "#B5502F" }]
      : [{ d: tache(h, x, y, 96, 94, 0.07, 22), f: "#69B14A", s: "#3F8431", w: 3 }, { d: droit(c), f: "#FBC02D", s: "#FBC02D", w: 8 }]), { d: ell(x, y, 80), f: "#A65F1B" }, { d: ell(x, y - 2, 77), f: "#DE9139" }, { d: ell(x - 14, y - 20, 48, 34, -0.5), f: "#F2B765", o: 0.7 }, { d: semer(h, 32, x, y - 4, 60).map(([u, v]) => ell(u, v, 4.6, 2.7, h() * 3)).join(""), f: "#FFF1CE", s: "#C07A2A", w: 1 }];
  },
  wraps: (z, h) => [-1, 0, 1].flatMap((i) => {
    const a = -0.55, q = (u: number, v: number) => placer([[u, v + i * 74]], z.x, z.y, a)[0], d = `M${pt(...q(-84, 0))}L${pt(...q(46, 0))}`, o = `M${pt(...q(-82, 7))}L${pt(...q(48, 7))}`, [x, y] = q(76, 0);
    return [{ d: o, s: "#1B1E3A", w: 62, o: 0.18 }, { d, s: "#D3A65C", w: 63 }, { d, s: "#F6E1B4", w: 58 }, { d: semer(h, 8, ...q(-26, 0), 34).map(([u, v]) => ell(u, v, entre(h, 4, 9), 4, a)).join(""), f: "#D59B50", o: 0.5 }, { d: ell(x, y, 32, 25, a + 1.57), f: "#F6E1B4", s: "#D3A65C", w: 4 }, { d: semer(h, 6, x, y, 16).map(([u, v]) => tache(h, u, v, 9, 7, 0.25, 7)).join(""), f: "#69B14A" }, { d: semer(h, 4, x, y, 13).map(([u, v]) => tache(h, u, v, 7, 6, 0.2, 6)).join(""), f: "#E9B873" }, { d: semer(h, 3, x, y, 14).map(([u, v]) => ell(u, v, 4.4)).join(""), f: "#E5402D" }];
  }),
  crepe: (z, h) => {
    const c = (k: number, o = 0) => lisse(placer([[-108, -108], [0, -114], [108, -108], [114, 0], [108, 108], [0, 114], [-108, 108], [-114, 0]], z.x, z.y + o, 0.12, k)), i = (k: number) => lisse(placer([[-62, -62], [0, -54], [62, -62], [54, 0], [62, 62], [0, 54], [-62, 62], [-54, 0]], z.x, z.y, 0.9, k));
    return [{ d: c(1, 6), f: "#1B1E3A", o: 0.18 }, { d: c(1), f: "#B9742A" }, { d: c(0.965), f: "#E5AC57" }, { d: semer(h, 34, z.x, z.y, 108).map(([x, y]) => tache(h, x, y, entre(h, 4, 10), entre(h, 3, 7), 0.25, 7)).join(""), f: "#C07A2A", o: 0.5 }, { d: i(1.1), f: "#A9641F", o: 0.6 }, { d: i(1.02), f: "#FCE3A0" }, { d: tache(h, z.x, z.y, 45, 42, 0.09), f: "#FFFDF6" }, { d: ell(z.x + 1, z.y + 2, 20), f: "#D9840E" }, { d: ell(z.x, z.y, 18.5), f: "#FBB022" }, { d: ell(z.x - 6, z.y - 6, 5.5, 3.2, -0.7), f: "#FFE7A6" }];
  },
  omelette: (z, h) => [{ d: tache(h, z.x, z.y, 128, 126, 0.03, 14), f: "#FBD25A", s: "#D9932B", w: 6 }, { d: semer(h, 18, z.x, z.y, 108).map(([x, y]) => tache(h, x, y, entre(h, 8, 18), entre(h, 5, 12), 0.25, 8)).join(""), f: "#FFE796" }, { d: semer(h, 9, z.x, z.y, 112).map(([x, y]) => tache(h, x, y, entre(h, 7, 13), 6, 0.25, 7)).join(""), f: "#D9932B", o: 0.55 }],
  puree: (z, h) => [{ d: tache(h, z.x + 2, z.y + 5, 72, 66, 0.06, 11), f: "#D9B766" }, { d: tache(h, z.x, z.y, 71, 64, 0.06, 11), f: "#FBE9B5" }, { d: [50, 33, 16].map((r) => `M${pt(z.x - r, z.y)}A${r} ${f1(r * 0.86)} 0 1 1 ${pt(z.x + r * 0.5, z.y + r * 0.74)}`).join(""), s: "#E8CB85", w: 6 }, { d: tache(h, z.x + 4, z.y - 2, 11, 8, 0.12, 6), f: "#FCD04E" }],
  galette: (z, h) => [{ d: tache(h, z.x + 2, z.y + 6, 62, 58, 0.04, 11), f: "#1B1E3A", o: 0.22 }, { d: tache(h, z.x, z.y, 61, 57, 0.04, 11), f: "#5B2D18" }, { d: tache(h, z.x, z.y - 3, 56, 52, 0.04, 11), f: "#86492B" }],
  escalopes: (z, h) => [[30, -24, -0.5], [44, 34, -0.2]].flatMap(([dx, dy, a]) => {
    const x = z.x + dx, y = z.y + dy;
    return [{ d: tache(h, x + 2, y + 6, 68, 34, 0.05, 11, a), f: "#1B1E3A", o: 0.2 }, { d: tache(h, x, y, 67, 34, 0.05, 11, a), f: "#B56A1E" }, { d: tache(h, x, y - 1, 62, 30, 0.05, 11, a), f: "#EBA548" }, { d: Array.from({ length: 58 }, () => { const t = h() * 6.28, k = Math.sqrt(h()) * 0.92; return placer([[60 * k * Math.cos(t), 28 * k * Math.sin(t)]], x, y, a)[0]; }).map(([u, v], i) => (i % 2 ? ell(u, v, 2.6) : "")).join(""), f: "#FBD48D" }, { d: semer(h, 14, x, y, 26).map(([u, v]) => ell(u, v, 2.4)).join(""), f: "#B56A1E" }];
  }),
  croques: (z, h) => [[-46, -40, -0.16], [30, 34, 0.12]].flatMap(([dx, dy, a]) => {
    const x = z.x + dx, y = z.y + dy, c = (k: number, o = 0) => lisse(placer([[-64, -62], [0, -66], [64, -62], [67, 0], [64, 62], [0, 66], [-64, 62], [-67, 0]], x, y + o, a, k));
    return [{ d: c(1.02, 7), f: "#1B1E3A", o: 0.22 }, { d: c(1), f: "#A65F1B" }, { d: c(0.94), f: "#E9B261" }, { d: tache(h, x, y, 56, 54, 0.09, 13), f: "#FCDD84" }, { d: semer(h, 11, x, y, 44).map(([u, v]) => tache(h, u, v, entre(h, 5, 13), entre(h, 4, 9), 0.25, 7)).join(""), f: "#D98B2E", o: 0.75 }];
  }),
  merguez: (z, h) => Array.from({ length: z.n }, (_, i) => i).flatMap((i) => {
    const a = -0.62, [p, m, q] = placer([[-68, -26 + i * 29], [0, -42 + i * 29], [68, -26 + i * 29]], z.x + 40, z.y + 14, a), d = `M${pt(...p)}Q${pt(...m)} ${pt(...q)}`, [r1, r2, r3] = placer([[-54, -36 + i * 29], [0, -48 + i * 29], [30, -42 + i * 29]], z.x + 40, z.y + 14, a);
    const [o, m2, l] = C[z.c.c ?? "merguez"], taches = z.c.c === "brick" ? [-44, -14, 18, 46].map((u) => ell(...placer([[u, -34 + i * 29 + entre(h, -5, 5)]], z.x + 40, z.y + 14, a)[0], 6, 3.4, h() * 3)).join("") : "";
    return [{ d, s: o, w: 26 }, { d, s: m2, w: 21 }, { d: taches, f: "#C07A2A", o: 0.6 }, { d: `M${pt(...r1)}Q${pt(...r2)} ${pt(...r3)}`, s: l, w: 4, o: 0.85 }];
  }),
  olives: (z, h) => semer(h, z.n, z.x, z.y, 92).flatMap(([x, y]) => { const a = h() * 3; return [{ d: ell(x + 1, y + 3, 13, 10.5, a), f: "#4E5E18" }, { d: ell(x, y, 12.5, 10, a), f: "#93AB3C" }, { d: ell(x + 6 * Math.cos(a), y + 6 * Math.sin(a), 3.2, 4, a), f: "#4E5E18" }, { d: ell(x - 4, y - 4, 3.4, 1.8, a), f: "#DBE8A0" }]; }),
  salade: (z, h) => semer(h, 9, z.x, z.y, (z.c.r ?? 50) * 0.75).flatMap(([x, y], i) => [{ d: tache(h, x + 1, y + 3, 24, 19, 0.18, 13), f: "#2F7431" }, { d: tache(h, x, y, 23, 18, 0.18, 13), f: ["#58A945", "#7CC04F", "#97D067"][i % 3] }, { d: trait(x, y, 22, h() * 3), s: "#DDF2BE", w: 2.4 }]),
};
