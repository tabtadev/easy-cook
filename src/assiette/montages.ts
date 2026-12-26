// Les plats qui se dessinent d'un bloc : lasagne, pizza, quiche, poulet rôti…
import { C, VERTS } from "./couleurs";
import { droit, ell, entre, lisse, placer, pt, semer, tache, trait, type Dessin, type Forme } from "./geometrie";

type P = [number, number];
const OMBRE = "#1B1E3A";
/** Rectangle à coins ronds. */
function bloc(w: number, l: number, coin: number, x: number, y: number, a: number) {
  const q = (u: number, v: number) => pt(...placer([[u, v]], x, y, a)[0]);
  return `M${q(-w + coin, -l)}L${q(w - coin, -l)}Q${q(w, -l)} ${q(w, -l + coin)}L${q(w, l - coin)}Q${q(w, l)} ${q(w - coin, l)}L${q(-w + coin, l)}Q${q(-w, l)} ${q(-w, l - coin)}L${q(-w, -l + coin)}Q${q(-w, -l)} ${q(-w + coin, -l)}Z`;
}

const ETAGES: Record<string, { cotes: string[]; dessus: string; bord: string; taches: string[] }> = {
  verte: { cotes: ["#C8361F", "#F3D38A", "#5E9A3C", "#FFF6E0", "#C8361F", "#F3D38A"], dessus: "#FCDD84", bord: "#D9932B", taches: ["#D98B2E", "#C8361F", "#FFF1C4"] },
  viande: { cotes: ["#7E3220", "#F3D38A", "#FFF6E0", "#A83A22", "#7E3220", "#F3D38A"], dessus: "#FCDD84", bord: "#D9932B", taches: ["#D98B2E", "#C8361F", "#FFF1C4"] },
  pate: { cotes: ["#6B351F", "#8A4B30", "#FCD04E", "#F0B92E", "#FBE9B5", "#FBE9B5"], dessus: "#FBE3A0", bord: "#E0B45C", taches: ["#E0A048", "#FFF6D8", "#D2622F"] },
};

export const MONTAGES: Record<string, Dessin> = {
  /** Haricots, lentilles, orzo : de petits ovales. */
  feves: (z, h) => {
    const [o, m, l] = C[z.c.c ?? "haricotRouge"], t = z.c.taille ?? 9, p = semer(h, z.n, z.x, z.y, z.c.r ?? 100).map(([x, y]) => ({ x, y, a: h() * 3 }));
    return [{ d: p.map((k) => ell(k.x + 0.8, k.y + t * 0.22, t * 1.08, t * 0.68, k.a)).join(""), f: o }, { d: p.map((k) => ell(k.x, k.y, t, t * 0.6, k.a)).join(""), f: m }, { d: p.map((k) => ell(k.x - t * 0.2, k.y - t * 0.2, t * 0.42, t * 0.16, k.a)).join(""), f: l, o: 0.85 }];
  },
  neigeRiz: (z, h) => { const d = semer(h, z.n, z.x, z.y, 100).map(([x, y]) => trait(x, y, 8, h() * 3)).join(""); return [{ d, s: "#D9A98A", w: 6 }, { d, s: "#FFFDF6", w: 4.4 }]; },
  lasagne: (z, h) => {
    const s = ETAGES[z.c.c ?? "viande"], c = (k: number, dy: number) => bloc(90 * k, 72 * k, 12, z.x, z.y - 16 + dy, -0.14);
    return [{ d: c(1.04, 56), f: OMBRE, o: 0.2 }, ...s.cotes.map((f, i): Forme => ({ d: c(1, 46 - i * 8), f })).flatMap((f) => [f, { d: f.d, s: "#5B2A17", w: 1.4, o: 0.25 }]),
      { d: c(1, 0), f: s.dessus, s: s.bord, w: 4 }, ...s.taches.map((f, i): Forme => ({ d: semer(h, 9, z.x, z.y - 14, 62).map(([x, y]) => tache(h, x, y, entre(h, 6, 17), entre(h, 5, 11), 0.25, 7)).join(""), f, o: i === 1 ? 0.75 : 0.85 }))];
  },
  pizza: (z, h) => [{ d: ell(z.x + 3, z.y + 8, 134, 122), f: OMBRE, o: 0.2 }, { d: tache(h, z.x, z.y, 134, 122, 0.03, 12), f: "#B9742A" }, { d: tache(h, z.x, z.y - 2, 129, 117, 0.03, 12), f: "#EDBE72" },
    { d: semer(h, 20, z.x, z.y, 124).map(([x, y]) => ell(x, y, entre(h, 4, 9), 4, h() * 3)).join(""), f: "#B9742A", o: 0.5 }, { d: tache(h, z.x, z.y, 110, 99, 0.04, 14), f: "#D9402B" },
    { d: semer(h, 13, z.x, z.y, 80).map(([x, y]) => tache(h, x, y, entre(h, 20, 32), entre(h, 16, 24), 0.2, 8)).join(""), f: "#FCE6A6" }, { d: semer(h, 10, z.x, z.y, 84).map(([x, y]) => tache(h, x, y, 7, 5, 0.25, 6)).join(""), f: "#D9923A", o: 0.75 }],
  quiche: (z, h) => {
    const bord = (r: number) => Array.from({ length: 26 }, (_, i) => ell(z.x + r * Math.cos(i * 0.2417), z.y + r * Math.sin(i * 0.2417), 17)).join("");
    return [{ d: ell(z.x + 4, z.y + 8, 130), f: OMBRE, o: 0.2 }, { d: bord(114), f: "#B9742A" }, { d: bord(112), f: "#E9B261" }, { d: ell(z.x, z.y, 112), f: "#D9932B" }, { d: ell(z.x, z.y, 106), f: "#FCDD84" }, { d: semer(h, 14, z.x, z.y, 90).map(([x, y]) => tache(h, x, y, entre(h, 8, 18), entre(h, 6, 11), 0.25, 7)).join(""), f: "#E9A83E", o: 0.7 }];
  },
  pain: (z, h) => [[16, 14, 0.5], [0, 0, 0.2]].flatMap(([dx, dy, a]) => {
    const x = z.x + dx, y = z.y + dy;
    return [{ d: tache(h, x + 2, y + 5, 68, 56, 0.05, 11, a), f: OMBRE, o: 0.2 }, { d: tache(h, x, y, 67, 55, 0.04, 11, a), f: "#F2D39A", s: "#C98836", w: 4 }, { d: semer(h, 15, x, y, 48).map(([u, v]) => tache(h, u, v, entre(h, 4, 10), entre(h, 3, 7), 0.25, 7)).join(""), f: "#C07A2A", o: 0.62 }];
  }),
  /** Deux moitiés de légume, ouvertes et garnies ensuite. */
  farcis: (z, h) => [-1, 1].flatMap((i) => {
    const [o, m, l] = C[z.c.c ?? "patateDouce"], [x, y] = placer([[i * 6, i * 45]], z.x, z.y, -0.35)[0], g = (k: number, dy = 0) => lisse(placer([[-112, 0], [-74, -34], [0, -42], [76, -32], [112, 2], [74, 34], [0, 42], [-76, 32]], x, y + dy, -0.35, k));
    return [{ d: g(1.02, 7), f: OMBRE, o: 0.2 }, { d: g(1), f: o }, { d: g(0.9), f: m }, { d: tache(h, x, y, 72, 20, 0.12, 11, -0.35), f: l, o: 0.7 }];
  }),
  avocat: (z) => Array.from({ length: z.n }, (_, i) => i).flatMap((i) => {
    const a = -0.9 + i * 0.12, x = z.x - 30 + i * 15, y = z.y + (i % 2) * 2, g = (k: number) => lisse(placer([[-30, 2], [-10, -9], [14, -10], [31, 0], [14, 4], [-8, 6]], x, y, a, k));
    return [{ d: g(1.16), f: "#3E6A26" }, { d: g(1.02), f: "#9CC552" }, { d: g(0.74), f: "#EAF0A8" }];
  }),
  nachos: (z, h) => semer(h, z.n, z.x, z.y, 118).flatMap(([x, y]) => {
    const a = h() * 6.28, g = (dy: number, k = 1) => droit(placer([[-24, -17], [26, -2], [-18, 24]], x, y + dy, a, k));
    return [{ d: g(4), f: "#A8671A", s: "#A8671A", w: 7 }, { d: g(0), f: "#F2B93F", s: "#F2B93F", w: 7 }, { d: g(-1, 0.5), f: "#FBD980", s: "#FBD980", w: 5, o: 0.8 }];
  }),
  sandwich: (z, h) => [-1, 1].flatMap((i) => {
    const a = -0.42, [x, y] = placer([[i * 12, i * 66]], z.x, z.y, a)[0], pain = (dy: number, k = 1) => lisse(placer([[-122, 0], [-104, -32], [0, -38], [104, -32], [122, 0], [104, 30], [0, 35], [-104, 30]], x, y + dy, a, k));
    const bord = (n: number, v: number, jeu: number) => Array.from({ length: n }, (_, k) => placer([[-92 + (184 * k) / (n - 1), v + entre(h, -jeu, jeu)]], x, y, a)[0]);
    return [{ d: pain(22, 1.02), f: OMBRE, o: 0.2 }, { d: pain(16), f: "#B9742A" }, { d: pain(13, 0.97), f: "#F6DFAE" }, { d: bord(7, 27, 2).map(([u, v]) => tache(h, u, v, 21, 14, 0.2, 9)).join(""), f: "#FCD04E", s: "#E0A02C", w: 1.6 }, { d: bord(16, 22, 4).map(([u, v]) => tache(h, u, v, 14, 11, 0.25, 7)).join(""), f: "#6B351F" }, { d: bord(13, 24, 4).map(([u, v]) => tache(h, u, v, 9, 6, 0.25, 6)).join(""), f: "#A8623F" },
      { d: bord(9, 23, 5).map(([u, v]) => trait(u, v, 15, h() * 1.4 - 0.7)).join(""), s: VERTS[1], w: 5.5 },
      { d: pain(-14), f: "#A65F1B" }, { d: pain(-17, 0.96), f: "#DE9A48" }, { d: [-66, -22, 22, 66].map((u) => { const [p, m, s] = placer([[u - 14, -18], [u + 4, -8], [u + 14, 8]], x, y - 19, a); return `M${pt(...p)}Q${pt(...m)} ${pt(...s)}`; }).join(""), s: "#F9DDA6", w: 9 }];
  }),
  painViande: (z, h) => {
    const a = -0.5, x = z.x + 36, y = z.y - 4, g = (k: number, dy = 0) => { const [u, v] = placer([[18, 0]], x, y + dy, a)[0]; return bloc(74 * k, 46 * k, 22 * k, u, v, a); };
    const tranche = (u: number, v: number): Forme[] => { const [p, q] = placer([[u, v]], x, y, a)[0]; return [{ d: tache(h, p + 2, q + 5, 42, 36, 0.04, 10, a), f: OMBRE, o: 0.2 }, { d: tache(h, p, q, 41, 35, 0.04, 10, a), f: "#5B2D18" }, { d: tache(h, p, q, 36, 30, 0.04, 10, a), f: "#A2633F" }, { d: semer(h, 12, p, q, 24).map(([s, t]) => ell(s, t, 3.4, 2.4)).join(""), f: "#C98B62" }]; };
    return [{ d: g(1, 9), f: OMBRE, o: 0.2 }, { d: g(1), f: "#5B2D18" }, { d: g(0.94, -2), f: "#8A4B30" }, { d: tache(h, ...placer([[18, -4]], x, y, a)[0], 60, 30, 0.09, 13, a), f: "#A81F17" }, { d: tache(h, ...placer([[16, -8]], x, y, a)[0], 54, 23, 0.09, 13, a), f: "#D9402B" }, { d: tache(h, ...placer([[-6, -16]], x, y, a)[0], 22, 5, 0.1, 8, a), f: "#F9826C", o: 0.8 }, ...tranche(-74, 30), ...tranche(-34, 62)];
  },
  /** Un poulet rôti entier, vu de dessus. */
  volaille: (z, h) => {
    const a = -0.35, k = 1.12, q = (u: number, v: number): P => placer([[u, v]], z.x, z.y, a, k)[0], g = (p: P[], e = 1, dy = 0) => lisse(placer(p, z.x, z.y + dy, a, k * e));
    const corps: P[] = [[-92, 0], [-74, -44], [-20, -62], [40, -52], [66, -20], [70, 0], [66, 20], [40, 52], [-20, 62], [-74, 44]];
    const cuisse = (s: number): Forme[] => {
      const p: P[] = [[0, s * 30], [30, s * 18], [70, s * 15], [100, s * 20], [104, s * 30], [78, s * 46], [40, s * 66], [8, s * 66], [-8, s * 50]];
      return [{ d: g(p, 1.03, 4), f: "#7E3A10", o: 0.55 }, { d: `M${pt(...q(96, s * 25))}L${pt(...q(121, s * 24))}`, s: "#EFE3C8", w: 12 }, { d: ell(...q(124, s * 19), 8) + ell(...q(125, s * 29), 8), f: "#FBF4E2" }, { d: g(p), f: "#A8551A" }, { d: lisse(placer(p.map(([u, v]): P => [u * 0.92 + 3, v * 0.9 + s * 4]), z.x, z.y, a, k)), f: "#D98B38" }, { d: tache(h, ...q(34, s * 42), 28, 11, 0.12, 8, a - s * 0.25), f: "#F6C681", o: 0.9 }];
    };
    const aile = (s: number): Forme[] => [{ d: g([[-70, s * 36], [-40, s * 52], [-22, s * 72], [-36, s * 84], [-66, s * 70], [-78, s * 50]]), f: "#A8551A" }, { d: g([[-66, s * 40], [-42, s * 55], [-29, s * 71], [-38, s * 78], [-62, s * 66], [-72, s * 51]]), f: "#DE9139" }];
    return [{ d: g(corps, 1.08, 13), f: OMBRE, o: 0.22 }, ...aile(-1), ...aile(1), { d: g(corps), f: "#A8551A" }, { d: g(corps, 0.95), f: "#DE9139" }, { d: tache(h, ...q(-26, -22), 50, 22, 0.08, 10, a), f: "#F6C681", o: 0.9 }, { d: tache(h, ...q(-26, 24), 44, 17, 0.08, 10, a), f: "#F2B765", o: 0.8 },
      { d: `M${pt(...q(-82, 0))}Q${pt(...q(-20, 5))} ${pt(...q(40, 0))}`, s: "#A8551A", w: 4.5, o: 0.75 }, { d: semer(h, 12, ...q(-30, 0), 58).map(([u, v]) => ell(u, v, entre(h, 2, 4.4), 2, h() * 3)).join(""), f: "#8A4312", o: 0.55 }, ...cuisse(-1), ...cuisse(1)];
  },
  brochettes: (z, h) => [-1, 0, 1].flatMap((i) => {
    const a = -0.5, q = (u: number): P => placer([[u, i * 46]], z.x + 26, z.y + 10, a)[0], [o, m, l] = C.shawarma;
    return [{ d: `M${pt(...q(-108))}L${pt(...q(104))}`, s: "#A9753A", w: 6 }, ...[-66, -33, 0, 33, 66].flatMap((u): Forme[] => { const [x, y] = q(u); return [{ d: tache(h, x + 1, y + 4, 21, 19, 0.1, 7), f: OMBRE, o: 0.2 }, { d: tache(h, x, y, 20, 18, 0.1, 7, a), f: o }, { d: tache(h, x, y - 1, 17, 15, 0.12, 7, a), f: m }, { d: trait(x - 3, y - 4, 17, a + 1) + trait(x + 5, y + 2, 15, a + 1), s: "#7A3D12", w: 2.6, o: 0.6 }, { d: ell(x - 5, y - 6, 5, 3, a), f: l, o: 0.9 }]; })];
  }),
  /** Rondelles de patate qui se chevauchent. */
  gratin: (z, h) => [96, 48].flatMap((r, k) => Array.from({ length: k ? 8 : z.n }, (_, i) => i).flatMap((i): Forme[] => {
    const t = (i / (k ? 8 : z.n)) * 2 * Math.PI + k, x = z.x + r * Math.cos(t), y = z.y + r * Math.sin(t);
    return [{ d: ell(x + 1, y + 3, 28), f: "#A8671A", o: 0.7 }, { d: tache(h, x, y, 27, 26, 0.04, 9), f: "#F6CF6E", s: "#D9A03C", w: 2 }, { d: tache(h, x + 5, y - 3, 10, 6, 0.25, 7), f: "#D9932B", o: 0.5 }];
  })),
  /** `large` : morceaux de chou cuit. Sinon, une petite salade râpée. */
  chou: (z, h) => {
    if (z.c.c === "large") return semer(h, 15, z.x, z.y, z.r).flatMap(([x, y], i): Forme[] => { const a = h() * 6.28, [p, q] = placer([[-18, 0], [18, 0]], x, y, a); return [{ d: tache(h, x + 1, y + 3, 27, 18, 0.2, 9, a), f: "#7DA04A" }, { d: tache(h, x, y, 26, 17, 0.2, 9, a), f: ["#D3E5A0", "#BBD67E", "#E6F0C4"][i % 3] }, { d: `M${pt(...p)}L${pt(...q)}`, s: "#F7FBE6", w: 4 }]; });
    const brin = (n: number, r: number) => semer(h, n, z.x, z.y, r).map(([x, y]) => { const a = h() * 6.28, [p, m, q] = placer([[-14, 0], [0, 9], [14, 0]], x, y, a); return `M${pt(...p)}Q${pt(...m)} ${pt(...q)}`; }).join("");
    const pale = brin(60, 44), carotte = brin(13, 40);
    return [{ d: tache(h, z.x + 1, z.y + 4, 56, 52, 0.08, 12), f: "#A9C46A" }, { d: pale, s: "#9CBB5C", w: 6.5 }, { d: brin(46, 44), s: "#E9F3CC", w: 4.6 }, { d: carotte, s: "#F58B2C", w: 4.6 }];
  },
  /** Feuilles de laitue garnies. */
  barquettes: (z, h) => [-1, 0, 1].flatMap((i): Forme[] => {
    const a = -0.5, [x, y] = placer([[i * 10, i * 80]], z.x, z.y, a)[0], g = (k: number, dy = 0) => tache(h, x, y + dy, 112 * k, 42 * k, 0.07, 19, a), sur = (n: number, r: number) => Array.from({ length: n }, (): P => placer([[entre(h, -72, 72), entre(h, -r, r)]], x, y, a)[0]);
    return [{ d: g(1.02, 7), f: OMBRE, o: 0.2 }, { d: g(1), f: "#4E9E45" }, { d: g(0.9), f: "#9BD36C" }, { d: tache(h, x, y, 82, 22, 0.08, 13, a), f: "#F8F3E4" }, { d: sur(34, 15).map(([u, v]) => tache(h, u, v + 1.5, 9, 7, 0.2, 6)).join(""), f: "#6E3412" }, { d: sur(30, 13).map(([u, v]) => tache(h, u, v, 7, 5.4, 0.2, 6)).join(""), f: "#B5713E" }, { d: sur(13, 13).map(([u, v]) => trait(u, v, 22, h() * 3)).join(""), s: "#F58B2C", w: 3.8 }, { d: sur(10, 14).map(([u, v]) => ell(u, v, 4.6)).join(""), f: "#EEF7D8", s: "#4E9A3A", w: 2.6 }, { d: sur(9, 14).map(([u, v]) => ell(u, v, 4.4, 3, h() * 3)).join(""), f: "#E3B568" }];
  }),
};
