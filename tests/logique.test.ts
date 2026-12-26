import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { DESSINS_CONNUS, dessiner } from "../src/assiette/couches";
import { ingredient, INGREDIENTS, type IdIngredient } from "../src/donnees/ingredients";
import { PLATS_EN } from "../src/donnees/en/plats";
import { PRIX_FRANCE } from "../src/donnees/prix-france";
import { parId, plat, RECETTES } from "../src/donnees/recettes";
import { deviner, regler } from "../src/langue";
import { etapeEnCours, noterEtape, noterSelection, oublierSelection, selectionEnCours } from "../src/logique/brouillons";
import { coutRecette, faireListe, stockApres, texteListe, totalCaisse } from "../src/logique/epicerie";
import { etatInitial, lire, lundiAPlanifier, reduire, type Etat } from "../src/logique/etat";
import { argent, duree, etape, liste, minuscule, nombre, nomLigne, phrase, quantite, singulier } from "../src/logique/format";
import { listeDe, listes, sources } from "../src/logique/listes";
import { planifier, prixPlat, raisons, remplacer, seuils } from "../src/logique/planifier";

/** Hasard reproductible (mulberry32). */
const graine = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const trouve = (ids: string[], id: IdIngredient, portions = 4, choix = {}, stock = {}) => faireListe(ids, portions, choix, stock).find((a) => a.id === id)!;

afterEach(() => regler({ langue: "fr", monnaie: "CAD" }));

describe("les recettes", () => {
  test("aucun doublon", () => {
    for (const cle of ["id", "nom", "court"] as const) expect(new Set(RECETTES.map((r) => r[cle])).size, cle).toBe(RECETTES.length);
  });
  test.each(RECETTES.map((r) => [r.id, r] as const))("%s est complète", (_, r) => {
    expect(r.ingredients.every((l) => l.id in INGREDIENTS)).toBe(true);
    expect(new Set(r.ingredients.map((l) => l.id)).size).toBe(r.ingredients.length);
    expect(r.etapes.length).toBeGreaterThanOrEqual(3);
    expect(r.actif).toBeLessThanOrEqual(r.temps);
    expect(r.couches.every((c) => (DESSINS_CONNUS as readonly string[]).includes(c.t))).toBe(true);
    expect(JSON.stringify(dessiner(r.id, r.support, r.couches))).not.toMatch(/NaN|undefined/);
    for (const p of [2, 4, 6, 8]) expect(r.etapes.map((x) => etape(x.texte, p)).join()).not.toMatch(/[{}]|NaN/);
    expect(coutRecette(r)).toBeGreaterThan(4);
    expect(coutRecette(r)).toBeLessThan(35);
  });
  test("chaque viande dit comment savoir qu'elle est cuite", () => {
    for (const r of RECETTES) {
      const etapes = r.etapes.map((x) => x.texte).join(" "), a = (...l: string[]) => r.ingredients.some((x) => l.includes(x.id));
      if (a("poulet", "pilon", "hautCuisse", "dindeHachee")) expect(etapes, r.id).toMatch(/74 °C/);
      if (a("pouletEntier")) expect(etapes, r.id).toMatch(/82 °C/);
      if (a("boeufHache", "merguez")) expect(etapes, r.id).toMatch(/71 °C|rose/);
    }
  });
  test("chaque épice et chaque sauce achetée est nommée dans les étapes", () => {
    const simple = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe"), oublis: string[] = [];
    for (const r of RECETTES) {
      const texte = simple(r.etapes.map((x) => x.texte).join(" "));
      for (const l of r.ingredients) {
        const i = ingredient(l.id);
        if (l.id === "selPoivre" || !["Épices", "Sauces et condiments"].includes(i.rayon) || /epices|sauce/.test(texte)) continue;
        if (!simple(i.nom).split(/[^a-z]+/).some((m) => m.length > 3 && texte.includes(m.replace(/s$/, "")))) oublis.push(`${r.id} : ${i.nom}`);
      }
    }
    expect(oublis).toEqual([]);
  });
  test("tout ingrédient sert à au moins une recette", () => {
    const utilises = new Set(RECETTES.flatMap((r) => r.ingredients.map((l) => l.id)));
    expect(Object.keys(INGREDIENTS).filter((id) => !utilises.has(id as IdIngredient))).toEqual([]);
  });
});

describe("les quantités", () => {
  test("fractions de cuisine", () => expect([0.5, 1, 1.5, 2.25, 12.4, 0.1].map(nombre)).toEqual(["½", "1", "1\u00a0½", "2\u00a0¼", "12", "¼"]));
  test("suivent le nombre de portions", () => {
    const l = parId.get("fajitas")!.ingredients;
    expect([2, 4, 8].map((p) => quantite(l[0], p))).toEqual(["300\u00a0g", "600\u00a0g", "1,2\u00a0kg"]);
    expect(quantite(l.find((x) => x.id === "huile")!, 4)).toBe("2\u00a0c. à soupe");
  });
  test("un seul se dit au singulier", () => {
    const l = parId.get("fajitas")!.ingredients.find((x) => x.id === "oignon")!;
    expect([nomLigne(l, 4), nomLigne(l, 8)]).toEqual(["Oignon jaune", "Oignons jaunes"]);
    expect(["Œufs", "Laitues romaines", "Pains à burger"].map(singulier)).toEqual(["Œuf", "Laitue romaine", "Pain à burger"]);
  });
  test("étapes recalculées", () => expect(etape("Mets {2,25} tasses et {300} g", 2)).toBe("Mets 1\u00a0¼ tasses et 150 g"));
  test("énumération", () => expect(phrase(["Huile d'olive", "Paprika"])).toBe("Huile d'olive, paprika."));
});

describe("la liste d'épicerie", () => {
  test("additionne deux recettes avant d'arrondir aux emballages", () => {
    const seul = (id: string) => RECETTES.find((r) => r.id === id)!.ingredients.find((l) => l.id === "poivron")?.q ?? 0;
    expect(trouve(["fajitas", "tchektchouka"], "poivron").achat).toBe(seul("fajitas") + seul("tchektchouka"));
    expect(trouve(["fajitas", "tchektchouka"], "poivron").pour).toHaveLength(2);
  });
  test("la viande se vend au poids, arrondie aux 50 g", () => {
    const a = trouve(["fajitas"], "poulet", 6);
    expect(a.achat % 50).toBe(0);
    expect(a.prix).toBeCloseTo((a.achat * ingredient("poulet").prix) / 1000);
  });
  test("achète toujours assez, pour toutes les recettes et portions", () => {
    for (const r of RECETTES) for (const p of [2, 4, 6, 8]) for (const a of faireListe([r.id], p)) {
      const f = ingredient(a.id).format;
      expect((f ? a.achat * f.contenu : a.achat) + 0.01, `${r.id} ${a.id}`).toBeGreaterThanOrEqual(a.besoin);
    }
  });
  test("le total ne compte ni les armoires ni le facultatif", () => {
    const l = faireListe(["fajitas"], 4);
    expect(l.some((a) => a.lieu === "maison")).toBe(true);
    expect(totalCaisse(l)).toBeCloseTo(l.filter((a) => a.lieu === "acheter").reduce((s, a) => s + a.prix, 0));
  });
  test("la caisse coûte au moins ce que les plats utilisent, hors armoires", () => {
    for (const r of RECETTES) {
      const l = faireListe([r.id], 4), utilise = coutRecette(r) - r.ingredients.filter((x) => !x.option && ingredient(x.id).placard).reduce((s, x) => s + (x.q * ingredient(x.id).prix) / (ingredient(x.id).format?.contenu ?? 1000), 0);
      expect(totalCaisse(l) + 0.01, r.id).toBeGreaterThanOrEqual(utilise);
    }
  });
  test("ce qui reste sert la semaine suivante, sauf le frais", () => {
    const l = faireListe(["fajitas"], 4), stock = stockApres(l, {});
    expect(stock.oignon).toBe(ingredient("oignon").format!.contenu - 1);
    expect(stock.poivron).toBeUndefined();
    expect(trouve(["fajitas"], "oignon", 4, {}, stock).lieu).toBe("maison");
    expect(totalCaisse(faireListe(["fajitas"], 4, {}, stock))).toBeLessThan(totalCaisse(l));
  });
  test("ce que la personne corrige passe avant le calcul", () => {
    expect(trouve(["fajitas"], "poivron", 4, { poivron: "maison" }).lieu).toBe("maison");
    expect(trouve(["fajitas"], "huile", 4, { huile: "acheter" }).achat).toBe(1);
  });
  test("texte à coller dans une note", () => expect(texteListe(faireListe(["fajitas"], 4), "Épicerie")).toMatch(/^Épicerie\n\nFruits et légumes\n- /));
});

describe("le choix des plats", () => {
  test("100 semaines : trois plats différents, jamais deux fois la même combinaison, un plat abordable", () => {
    for (let i = 0; i < 100; i++) {
      const s = planifier({ nombre: 3, sources: sources(i % 2 ? "defaut" : "tous", []), hasard: graine(i) }).map(plat);
      expect(new Set(s).size).toBe(3);
      expect(new Set(s.map((r) => r.proteine + r.base)).size).toBe(3);
      expect(s.some((r) => prixPlat(r.id) <= seuils().pasCher)).toBe(true);
    }
  });
  test.each([["defaut", 3, 104], ["tous", 4, 156]])("à la longue, toute la liste %s sort et aucun plat ne domine", (id, combien, semaines) => {
    const historique: string[][] = [], hasard = graine(7), plats = listeDe(id, []).plats;
    for (let i = 0; i < semaines; i++) historique.unshift(planifier({ nombre: combien, sources: sources(id, []), historique, hasard }));
    const fois = plats.map((x) => historique.filter((s) => s.includes(x)).length), moyenne = (semaines * combien) / plats.length;
    expect(Math.min(...fois)).toBeGreaterThan(0);
    expect(Math.max(...fois)).toBeLessThan(moyenne * 3.4);
  }, 30_000);
  test("ne ressort pas les plats des deux dernières semaines", () => {
    const historique: string[][] = [];
    for (let i = 0; i < 30; i++) {
      const s = planifier({ nombre: 3, historique, hasard: graine(i + 500) });
      expect(s.filter((id) => historique.slice(0, 2).flat().includes(id))).toEqual([]);
      historique.unshift(s);
    }
  });
  test("un plat mis de côté ne sort jamais", () => {
    for (let i = 0; i < 60; i++) expect(planifier({ nombre: 4, exclus: ["fajitas", "saumon"], hasard: graine(i) })).not.toEqual(expect.arrayContaining([expect.stringMatching(/^(fajitas|saumon)$/)]));
  });
  test("changer 20 fois propose 20 plats nouveaux et ne touche pas aux autres", () => {
    let plats = ["fajitas", "bolognaise", "tchektchouka"];
    const refuses: string[] = [];
    for (let i = 0; i < 20; i++) {
      const n = remplacer(plats, 0, { refuses, hasard: graine(i) });
      expect([...refuses, ...plats]).not.toContain(n);
      refuses.push(plats[0]);
      plats = [n, plats[1], plats[2]];
    }
  });
});

describe("les listes", () => {
  const toutes = listes(["fajitas"]);
  test("chacune a un nom, une phrase et assez de plats connus pour une semaine complète", () => {
    expect(new Set(toutes.map((l) => l.id)).size).toBe(toutes.length);
    for (const l of toutes.filter((x) => x.id !== "favoris")) {
      expect(l.nom && l.description, l.id).toBeTruthy();
      expect(l.plats.length, l.id).toBeGreaterThanOrEqual(7);
      expect(new Set(l.plats).size, l.id).toBe(l.plats.length);
      expect(l.plats.filter((id) => !parId.has(id)), l.id).toEqual([]);
    }
  });
  test("chaque plat est dans « Tous », et « Végétarien » ne contient ni viande ni poisson", () => {
    expect(listeDe("tous", []).plats).toHaveLength(RECETTES.length);
    const viande = (id: IdIngredient) => (ingredient(id).rayon === "Viandes et poissons" && id !== "tofu") || ["bouillon", "thon", "saumonBoite"].includes(id);
    for (const id of listeDe("vegetarien", []).plats) expect(parId.get(id)!.ingredients.filter((l) => !l.option && viande(l.id)), id).toEqual([]);
  });
  test("le hasard reste dans la liste, pour toutes les listes et toutes les tailles", () => {
    for (const l of toutes.filter((x) => x.id !== "favoris")) for (const nombre of [1, 3, 5, 7]) {
      const s = planifier({ nombre, sources: sources(l.id, []), hasard: graine(nombre) });
      expect(new Set(s).size).toBe(nombre);
      expect(s.filter((id) => !l.plats.includes(id)), l.id).toEqual([]);
    }
  });
  test("des favoris trop peu nombreux sortent tous, et la liste Défaut complète", () => {
    const favoris = ["loubia", "chorba"], s = planifier({ nombre: 4, sources: sources("favoris", favoris), hasard: graine(3) });
    expect(s).toEqual(expect.arrayContaining(favoris));
    expect(s.filter((id) => !favoris.includes(id) && !listeDe("defaut", []).plats.includes(id))).toEqual([]);
    expect(planifier({ nombre: 3, sources: sources("favoris", []), hasard: graine(3) })).toHaveLength(3);
  });
  test("changer un plat pioche dans la même liste, même après en avoir fait le tour", () => {
    const { plats } = listeDe("epices", []), refuses: string[] = [];
    let s = plats.slice(0, 3);
    for (let i = 0; i < 25; i++) {
      const n = remplacer(s, 1, { sources: sources("epices", []), refuses, hasard: graine(i) });
      expect(plats).toContain(n);
      expect(s).not.toContain(n);
      refuses.push(s[1]);
      s = [s[0], n, s[2]];
    }
  });
  test("tout est mis de côté : on propose quand même une semaine", () => expect(planifier({ nombre: 3, exclus: RECETTES.map((r) => r.id), hasard: graine(1) })).toHaveLength(3));
});

describe("la semaine", () => {
  const depart = (): Etat => ({ ...etatInitial(), semaine: { ...etatInitial().semaine, debut: "2027-01-04", plats: ["fajitas", "bolognaise", "tchektchouka"] } });
  test("dès vendredi, on prépare la semaine suivante", () => expect(["2026-12-23", "2026-12-26", "2026-12-28"].map((d) => lundiAPlanifier(new Date(`${d}T12:00`)))).toEqual(["2026-12-21", "2026-12-28", "2026-12-28"]));
  test("« Tout changer » respecte les plats gardés, à leur place", () => {
    const e = reduire(reduire(depart(), { type: "garder", id: "bolognaise" }), { type: "toutChanger" });
    expect(e.semaine.plats[1]).toBe("bolognaise");
    expect(e.semaine.plats).not.toContain("fajitas");
  });
  test("choisir une liste retire les plats non gardés dans cette liste", () => {
    const e = reduire(reduire(depart(), { type: "garder", id: "bolognaise" }), { type: "liste", id: "vegetarien" }), { plats } = listeDe("vegetarien", []);
    expect([e.liste, e.semaine.plats[1]]).toEqual(["vegetarien", "bolognaise"]);
    expect([e.semaine.plats[0], e.semaine.plats[2]].every((id) => plats.includes(id))).toBe(true);
    // les tirages suivants y restent
    const suite = reduire(reduire(e, { type: "changer", place: 0 }), { type: "nombre", n: 5 });
    expect(suite.semaine.plats.filter((id) => id !== "bolognaise" && !plats.includes(id))).toEqual([]);
    expect(reduire(reduire(suite, { type: "valider" }), { type: "nouvelleSemaine" }).semaine.plats.every((id) => plats.includes(id))).toBe(true);
  });
  test("changer de liste ne touche ni à un menu validé, ni à un menu choisi à la main", () => {
    for (const e of [reduire(depart(), { type: "valider" }), reduire(depart(), { type: "composer", plats: ["saumon", "tacos"] })]) {
      const apres = reduire(e, { type: "liste", id: "italien" });
      expect(apres.liste).toBe("italien");
      expect(apres.semaine).toBe(e.semaine);
    }
  });
  test("une sauvegarde d'avant les listes, ou une liste disparue, revient à Défaut", () => {
    const { liste: _, ...vieux } = depart();
    expect(lire(JSON.stringify(vieux))).toMatchObject({ liste: "defaut", semaine: { plats: vieux.semaine.plats } });
    expect(lire(JSON.stringify({ ...vieux, liste: "inconnue" })).liste).toBe("defaut");
    expect(lire(JSON.stringify({ ...vieux, liste: "favoris" })).liste).toBe("favoris");
  });
  test("ajouter puis enlever un plat garde les autres", () => {
    const quatre = reduire(depart(), { type: "nombre", n: 4 });
    expect(quatre.semaine.plats.slice(0, 3)).toEqual(depart().semaine.plats);
    expect(reduire(quatre, { type: "nombre", n: 2 }).semaine.plats).toEqual(["fajitas", "bolognaise"]);
  });
  test("après validation, passer à deux plats garde la semaine, le plat cuisiné et l'habitude de trois", () => {
    let e = reduire(depart(), { type: "valider" });
    e = reduire(reduire(e, { type: "cuisine", id: "tchektchouka" }), { type: "nombre", n: 2 });
    expect(e.semaine).toMatchObject({ validee: true, plats: ["fajitas", "tchektchouka"], cuisines: ["tchektchouka"] });
    expect(e.nombre).toBe(3);
    expect(reduire(e, { type: "nouvelleSemaine" }).semaine.plats).toHaveLength(3);
  });
  test("retirer un plat précis, jusqu'à un seul", () => {
    const deux = reduire(depart(), { type: "retirer", id: "bolognaise" }), un = reduire(deux, { type: "retirer", id: "fajitas" });
    expect([deux.semaine.plats, un.semaine.plats]).toEqual([["fajitas", "tchektchouka"], ["tchektchouka"]]);
    expect(reduire(un, { type: "retirer", id: "tchektchouka" })).toBe(un);
    expect(faireListe(un.semaine.plats, 4).length).toBeGreaterThan(0);
  });
  test("composer sa semaine à la main, avec ou sans le hasard pour finir", () => {
    const main = reduire(depart(), { type: "composer", plats: ["saumon", "tacos", "saumon"] });
    expect([main.semaine.plats, main.semaine.gardes, main.nombre]).toEqual([["saumon", "tacos"], ["saumon", "tacos"], 2]);
    const mixte = reduire(depart(), { type: "composer", plats: ["saumon"], completer: true });
    expect(mixte.semaine.plats[0]).toBe("saumon");
    expect(new Set(mixte.semaine.plats).size).toBe(3);
    expect(reduire(depart(), { type: "composer", plats: [] }).semaine.plats).toEqual(depart().semaine.plats);
    expect(reduire(depart(), { type: "composer", plats: RECETTES.map((r) => r.id) }).semaine.plats).toHaveLength(7);
    // tout est gardé après un choix à la main : « Tout changer » doit quand même marcher
    expect(reduire(main, { type: "toutChanger" }).semaine.plats).not.toContain("saumon");
  });
  test("ajouter un plat en plus, sept au maximum, sans doublon", () => {
    let e = reduire(depart(), { type: "ajouter", id: "saumon" });
    expect(e.semaine.plats.at(-1)).toBe("saumon");
    expect(reduire(e, { type: "ajouter", id: "saumon" })).toBe(e);
    for (const r of RECETTES) e = reduire(e, { type: "ajouter", id: r.id });
    expect(e.semaine.plats).toHaveLength(7);
  });
  test("une case cochée retient la quantité : s'il en faut plus, elle se décoche", () => {
    const achat = (e: Etat) => trouve(e.semaine.plats, "poivron", e.portions).achat, pris = (e: Etat) => (e.semaine.coches.poivron ?? 0) >= achat(e);
    const e = reduire(reduire(depart(), { type: "valider" }), { type: "cocher", id: "poivron", achat: achat(depart()) });
    expect(pris(e)).toBe(true);
    expect(pris(reduire(e, { type: "retirer", id: "tchektchouka" }))).toBe(true);
    expect(pris(reduire(e, { type: "portions", n: 8 }))).toBe(false);
    expect(reduire(e, { type: "cocher", id: "poivron", achat: achat(e) }).semaine.coches.poivron).toBeUndefined();
  });
  test("les cases cochées de l'ancienne version sont reprises", () => {
    const vieux = { ...depart(), semaine: { ...depart().semaine, coches: ["poivron", "inconnu"] } };
    expect(lire(JSON.stringify(vieux)).semaine.coches).toEqual({ poivron: trouve(vieux.semaine.plats, "poivron").achat });
  });
  test("choisir un plat déjà au menu ne crée pas de doublon", () => expect(reduire(depart(), { type: "choisir", place: 0, id: "bolognaise" }).semaine.plats).toEqual(depart().semaine.plats));
  test("la semaine suivante part de zéro, avec les restes et l'historique", () => {
    const e = reduire(reduire(depart(), { type: "valider" }), { type: "nouvelleSemaine" });
    expect(e.historique[0].plats).toEqual(depart().semaine.plats);
    expect(e.semaine.debut >= "2027-01-11").toBe(true);
    expect(e.semaine.validee).toBe(false);
    expect(e.stock.oignon).toBeGreaterThan(0);
    expect(e.semaine.plats.filter((id) => depart().semaine.plats.includes(id))).toEqual([]);
  });
  test("une semaine reçue par lien reste modifiable", () => {
    const e = reduire(depart(), { type: "partage", plats: ["fajitas", "tacos"], portions: 2 });
    expect([e.semaine.plats, e.portions, e.semaine.gardes]).toEqual([["fajitas", "tacos"], 2, []]);
    expect(reduire(e, { type: "toutChanger" }).semaine.plats).not.toContain("fajitas");
  });
  test("une sauvegarde abîmée ne casse rien", () => {
    for (const t of [null, "", "{", "{}", '{"version":1,"semaine":{"plats":["inconnu"]}}', '{"version":1,"semaine":{"plats":["fajitas"]}}']) expect(lire(t).semaine.plats.length).toBeGreaterThan(0);
    const validee = reduire(depart(), { type: "valider" });
    expect(lire(JSON.stringify(validee))).toEqual(validee);
  });
  test("une vieille proposition jamais validée prend la date du jour", () => {
    const vieille = depart();
    vieille.semaine.debut = "2025-01-06";
    expect(lire(JSON.stringify(vieille)).semaine).toMatchObject({ debut: lundiAPlanifier(), plats: vieille.semaine.plats });
  });
});

describe("ce qui n'est pas fini", () => {
  beforeEach(() => {
    const boite = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => boite.get(k) ?? null, setItem: (k: string, v: string) => boite.set(k, v), removeItem: (k: string) => boite.delete(k) });
  });
  test("on retrouve l'étape de la recette en cours, pendant quatre heures", () => {
    noterEtape("tacos", 3);
    expect([etapeEnCours("tacos"), etapeEnCours("saumon"), etapeEnCours("tacos", Date.now() + 5 * 3600_000)]).toEqual([3, 0, 0]);
    noterEtape("saumon", 0); // ouvrir une autre recette n'efface rien
    expect(etapeEnCours("tacos")).toBe(3);
    noterEtape("tacos", 0);
    expect(etapeEnCours("tacos")).toBe(0);
  });
  test("on retrouve une sélection commencée, pour la même semaine seulement", () => {
    noterSelection("2027-01-04", ["tacos"]);
    expect([selectionEnCours("2027-01-04"), selectionEnCours("2027-01-11")]).toEqual([["tacos"], null]);
    oublierSelection();
    expect(selectionEnCours("2027-01-04")).toBeNull();
    localStorage.setItem("popote-selection", "{abîmé");
    expect(selectionEnCours("2027-01-04")).toBeNull();
  });
});

describe("l'anglais", () => {
  const quantites = (t: string) => (t.match(/\{[\d,]+\}/g) ?? []).sort(), degres = (t: string) => (t.match(/\d+ °[CF]/g) ?? []).sort();
  test("ni plat oublié, ni plat inconnu, ni nom en double", () => {
    expect(Object.keys(PLATS_EN).sort()).toEqual(RECETTES.map((r) => r.id).sort());
    for (const cle of ["nom", "court"] as const) expect(new Set(Object.values(PLATS_EN).map((x) => x[cle])).size).toBe(RECETTES.length);
  });
  test.each(RECETTES.map((r) => [r.id, r] as const))("%s dit la même chose qu'en français", (id, r) => {
    const x = PLATS_EN[id];
    expect(x.etapes).toHaveLength(r.etapes.length);
    r.etapes.forEach((e, i) => {
      expect(quantites(x.etapes[i]), `étape ${i + 1}`).toEqual(quantites(e.texte));
      expect(degres(x.etapes[i]), `étape ${i + 1}`).toEqual(degres(e.texte));
    });
    expect(degres(x.astuce)).toEqual(degres(r.astuce));
    const notes = r.ingredients.filter((l) => l.note);
    expect(Object.keys(x.notes).sort()).toEqual(notes.map((l) => l.id).sort());
    for (const l of notes) expect(quantites(x.notes[l.id]!)).toEqual(quantites(l.note!));
    const tout = JSON.stringify(x);
    expect(tout).not.toMatch(/[àâçèêëîïôùûœ«»]| [:;!?]|\b(le|les|des|avec|dans|puis|et|une)\b/i);
    expect([x.nom, x.court, x.accroche, x.conserver, x.astuce, ...x.etapes, ...Object.values(x.notes)].every(Boolean)).toBe(true);
  });
  test("chaque épice et chaque sauce achetée est nommée dans les étapes", () => {
    regler({ langue: "en" });
    const oublis: string[] = [];
    for (const r of RECETTES.map((x) => plat(x.id))) {
      const texte = r.etapes.map((x) => x.texte).join(" ").toLowerCase();
      for (const l of r.ingredients) {
        const i = ingredient(l.id);
        if (l.id === "selPoivre" || !["Épices", "Sauces et condiments"].includes(i.rayon) || /spices|sauce|dressing/.test(texte)) continue;
        if (!i.nom.toLowerCase().split(/[^a-z]+/).some((m) => m.length > 2 && texte.includes(m.replace(/s$/, "")))) oublis.push(`${r.id}: ${i.nom}`);
      }
    }
    expect(oublis).toEqual([]);
  });
  test("chaque ingrédient a un nom, une pièce et un emballage anglais", () => {
    const fr = Object.keys(INGREDIENTS).map((id) => ingredient(id as IdIngredient));
    regler({ langue: "en" });
    Object.keys(INGREDIENTS).forEach((id, i) => {
      const x = ingredient(id as IdIngredient);
      expect(x.nom, id).not.toMatch(/[àâçèéêîôûœ]/);
      expect(!!x.piece, id).toBe(!!fr[i].piece);
      expect(!!x.format?.nom, id).toBe(!!fr[i].format?.nom);
      expect(x.format?.contenu, id).toBe(fr[i].format?.contenu);
      // même grosseur d'emballage dans les deux langues
      expect(x.format?.nom.match(/\d+/g), id).toEqual(fr[i].format?.nom.replace(/(\d),(\d)/g, "$1.$2").match(/\d+/g));
      if (x.format?.nom) expect(x.format.pluriel, id).toMatch(/s\b|dozen/);
      expect([x.prix, x.rayon, x.garde], id).toEqual([fr[i].prix, fr[i].rayon, fr[i].garde]);
    });
  });
  test("nombres, mesures, dates et énumérations", () => {
    regler({ langue: "en" });
    const l = plat("fajitas").ingredients, trouver = (id: string) => l.find((x) => x.id === id)!;
    expect([2, 8].map((p) => quantite(l[0], p))).toEqual(["300\u00a0g", "1.2\u00a0kg"]);
    expect([quantite(trouver("huile"), 4), quantite(trouver("cumin"), 4), quantite(trouver("selPoivre"), 4)]).toEqual(["2\u00a0tbsp", "1\u00a0tsp", "to taste"]);
    expect([nomLigne(trouver("oignon"), 4), nomLigne(trouver("oignon"), 6)]).toEqual(["Yellow onion", "Yellow onions"]);
    expect([argent(12), argent(3.5, true), duree(65), liste(["a", "b", "c"])]).toEqual(["$12", "$3.50", "1\u00a0h\u00a05\u00a0min", "a, b, and c"]);
    expect(["Soy sauce", "Dijon mustard"].map(minuscule)).toEqual(["soy sauce", "Dijon mustard"]);
    expect(texteListe(faireListe(["fajitas"], 4), "Groceries")).toMatch(/^Groceries\n\nFruit and vegetables\n- [A-Z][a-z ]+: /);
  });
  test("le nombre et la grosseur de l'emballage ne se collent pas", () => {
    regler({ langue: "en" });
    const l = plat("chili-vege").ingredients.find((x) => x.id === "haricotNoir")!;
    expect(quantite(l, 8)).toBe("2\u00a0×\u00a0540\u00a0ml cans");
    for (const r of RECETTES) for (const a of faireListe([r.id], 8)) expect(a.libelle, a.id).not.toMatch(/^\d+\s\d/);
  });
  test("la mesure s'accorde avec la quantité, dans les deux langues", () => {
    expect([2, 4, 8].map((p) => etape("{1} tasse", p))).toEqual(["½ tasse", "1 tasse", "2 tasses"]);
    expect([2, 8].map((p) => etape("{0,75} cup of water", p))).toEqual(["½ cup of water", "1\u00a0½ cups of water"]);
  });
  test("les listes gardent les mêmes plats", () => {
    const fr = listes([]).map((l) => l.plats);
    regler({ langue: "en" });
    expect(listes([]).map((l) => l.plats)).toEqual(fr);
    expect(listes([]).map((l) => l.nom + l.description).join()).not.toMatch(/[àâçèéêîôûœ]/);
    expect(raisons(["fajitas", "bolognaise", "tchektchouka"]).join()).not.toMatch(/ : |plat|viande/);
  });
});

describe("les euros", () => {
  test("chaque ingrédient a un prix de France plausible, à côté de celui du Québec", () => {
    const autres: string[] = [];
    for (const id of Object.keys(INGREDIENTS) as IdIngredient[]) {
      const f = PRIX_FRANCE[id], prix = typeof f === "number" ? f : f.prix, ratio = prix / INGREDIENTS[id].prix;
      if (!(ratio > 0.2 && ratio < 2.2)) autres.push(`${id} ${ratio.toFixed(2)}`);
    }
    expect(autres).toEqual([]);
  });
  test("les prix et le signe suivent la monnaie, pas les quantités", () => {
    const cad = faireListe(["fajitas"], 4), avant = prixPlat("fajitas");
    regler({ monnaie: "EUR" });
    const eur = faireListe(["fajitas"], 4);
    expect(eur.map((a) => [a.id, a.achat, a.libelle, a.lieu])).toEqual(cad.map((a) => [a.id, a.achat, a.libelle, a.lieu]));
    expect(totalCaisse(eur)).not.toBeCloseTo(totalCaisse(cad));
    expect(prixPlat("fajitas")).toBeCloseTo(coutRecette(parId.get("fajitas")!));
    expect(prixPlat("fajitas")).not.toBeCloseTo(avant);
    expect([argent(12), argent(3.5, true)]).toEqual(["12\u00a0€", "3,50\u00a0€"]);
    regler({ langue: "en" });
    expect(argent(3.5, true)).toBe("€3.50");
  });
  test("« Petit prix » reste une vraie liste et le tirage garde un plat abordable", () => {
    regler({ monnaie: "EUR" });
    const petit = listeDe("budget", []);
    expect(petit.description).toContain("€");
    expect(petit.plats.length).toBeGreaterThanOrEqual(15);
    expect(petit.plats.length).toBeLessThan(35);
    for (let i = 0; i < 40; i++) expect(planifier({ nombre: 3, sources: sources("tous", []), hasard: graine(i) }).some((id) => prixPlat(id) <= seuils().pasCher)).toBe(true);
  });
  test("le four passe en °C, la cuisson de la viande ne bouge pas", () => {
    regler({ monnaie: "EUR" });
    expect(etape("Four à 425 °F, 400 °F, 375 °F ou 450 °F, viande à 74 °C.", 4)).toBe("Four à 220 °C, 200 °C, 190 °C ou 230 °C, viande à 74 °C.");
  });
});

describe("le choix de départ", () => {
  test("suit l'appareil, sans surprendre qui avait déjà le site", () => {
    expect(deviner(null, false, ["fr-CA", "en"], "America/Toronto")).toEqual({ langue: "fr", monnaie: "CAD" });
    expect(deviner(null, false, ["en-US"], "America/New_York")).toEqual({ langue: "en", monnaie: "CAD" });
    expect(deviner(null, false, ["fr-FR"], "Europe/Paris")).toEqual({ langue: "fr", monnaie: "EUR" });
    expect(deviner(null, false, ["es-ES", "fr"], "Europe/Madrid")).toEqual({ langue: "fr", monnaie: "EUR" });
    expect(deviner(null, false, ["de"], "Europe/Berlin").langue).toBe("en");
    expect(deviner(null, true, ["en-CA"], "Europe/Paris")).toEqual({ langue: "fr", monnaie: "CAD" });
  });
  test("ce que la personne a choisi passe avant, même si une partie est abîmée", () => {
    expect(deviner('{"langue":"en","monnaie":"EUR"}', true, ["fr"], "America/Toronto")).toEqual({ langue: "en", monnaie: "EUR" });
    expect(deviner('{"langue":"en","monnaie":"YEN"}', true, ["fr"], "America/Toronto")).toEqual({ langue: "en", monnaie: "CAD" });
    for (const t of ["{", "null", "3"]) expect(deviner(t, false, ["fr"], "America/Toronto").langue).toBe("fr");
  });
});
