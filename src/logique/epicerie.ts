import { ingredient, nomRayon, RAYONS, type IdIngredient, type Rayon } from "../donnees/ingredients";
import { parId, PORTIONS_BASE, type Recette } from "../donnees/recettes";
import { langue, t } from "../langue";
import { compter, mesure, nomUn } from "./format";

/** Où se trouve un article cette semaine. */
export type Lieu = "acheter" | "maison" | "facultatif";
/** Ce que la personne a corrigé à la main. */
export type Choix = Partial<Record<IdIngredient, "acheter" | "maison">>;
/** Ce qui reste des semaines passées, dans l'unité de base. */
export type Stock = Partial<Record<IdIngredient, number>>;

export interface Article {
  id: IdIngredient;
  nom: string;
  rayon: Rayon;
  lieu: Lieu;
  /** Quantité dont les recettes ont besoin, unité de base. Zéro pour « au goût ». */
  besoin: number;
  /** Nombre d'emballages à prendre, ou grammes pour ce qui se vend au poids. */
  achat: number;
  libelle: string;
  prix: number;
  estime: boolean;
  /** Il en reste déjà une partie à la maison. */
  reste: number;
  /** Identifiants des plats qui en ont besoin. */
  pour: string[];
}

export const prixUnitaire = (id: IdIngredient) => {
  const i = ingredient(id);
  return i.format ? i.prix / i.format.contenu : i.prix / 1000;
};

/** Coût de ce que la recette utilise vraiment, pas des emballages entiers. */
export const coutRecette = (r: Recette, portions = PORTIONS_BASE) =>
  r.ingredients.filter((l) => !l.option).reduce((s, l) => s + (l.q * portions * prixUnitaire(l.id)) / PORTIONS_BASE, 0);

function acheter(id: IdIngredient, manque: number) {
  const i = ingredient(id);
  if (!i.format) {
    const g = Math.ceil(manque / 50) * 50; // au comptoir, on arrondit aux 50 g
    return { achat: g, libelle: mesure(g, "g"), prix: (g * i.prix) / 1000 };
  }
  const n = Math.max(1, Math.ceil(manque / i.format.contenu - 0.001)), nom = n > 1 ? i.format.pluriel ?? i.format.nom : i.format.nom;
  return { achat: n, libelle: compter(String(n), nom), prix: n * i.prix };
}

export function faireListe(ids: string[], portions: number, choix: Choix = {}, stock: Stock = {}): Article[] {
  const besoins = new Map<IdIngredient, { requis: number; option: number; seulementOption: boolean; pour: string[] }>();
  for (const id of ids) {
    const r = parId.get(id);
    for (const l of r?.ingredients ?? []) {
      const b = besoins.get(l.id) ?? { requis: 0, option: 0, seulementOption: true, pour: [] }, n = (l.q * portions) / PORTIONS_BASE;
      if (l.option) b.option += n;
      else { b.requis += n; b.seulementOption = false; }
      b.pour.push(id);
      besoins.set(l.id, b);
    }
  }
  return [...besoins].map(([id, b]) => {
    const i = ingredient(id), reste = stock[id] ?? 0, besoin = b.seulementOption ? b.option : b.requis;
    const lieu: Lieu = choix[id] ?? (b.seulementOption ? "facultatif" : i.placard || (reste > 0 && reste >= besoin) ? "maison" : "acheter");
    const manque = choix[id] === "acheter" && reste >= besoin ? besoin : besoin - reste;
    const pris = acheter(id, Math.max(manque, 0));
    return { id, nom: pris.libelle === "1" ? nomUn(i) : i.nom, rayon: i.rayon, lieu, besoin, reste, estime: !!i.estime, pour: b.pour, ...pris };
  }).sort((a, b) => RAYONS.indexOf(a.rayon) - RAYONS.indexOf(b.rayon) || a.nom.localeCompare(b.nom, langue()));
}

export const totalCaisse = (l: Article[]) => l.filter((a) => a.lieu === "acheter").reduce((s, a) => s + a.prix, 0);

/** Ce qui reste à la maison une fois la semaine cuisinée. Le frais ne compte pas : il ne se garde pas. */
export function stockApres(articles: Article[], stock: Stock): Stock {
  const suite: Stock = { ...stock };
  for (const a of articles) {
    const i = ingredient(a.id);
    if (!i.garde || !i.format || a.lieu === "facultatif") continue;
    const achete = a.lieu === "acheter" ? a.achat * i.format.contenu : 0;
    // « J'en ai déjà » sans quantité connue : on suppose un emballage entamé
    const avant = a.lieu === "maison" && a.reste < a.besoin ? i.format.contenu : a.reste;
    suite[a.id] = Math.max(0, Math.round((avant + achete - a.besoin) * 100) / 100);
  }
  return suite;
}

export function texteListe(articles: Article[], titre: string): string {
  const l = articles.filter((a) => a.lieu === "acheter");
  const rayons = RAYONS.map((r) => [r, l.filter((a) => a.rayon === r)] as const).filter(([, x]) => x.length);
  return [titre, ...rayons.map(([r, x]) => [nomRayon(r), ...x.map((a) => `- ${a.nom}${t(" :", ":")} ${a.libelle}`)].join("\n"))].join("\n\n");
}
