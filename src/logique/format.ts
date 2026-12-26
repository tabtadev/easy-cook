import { ingredient } from "../donnees/ingredients";
import { PORTIONS_BASE, type Ligne } from "../donnees/recettes";

const INSECABLE = "\u00a0";
const FRACTIONS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

/** 1.5 devient « 1 ½ ». Au quart près sous 10, à l'unité au-dessus. */
export function nombre(x: number): string {
  if (x >= 10) return Math.round(x).toLocaleString("fr-CA").replace(/\s/g, INSECABLE);
  const quart = Math.max(0.25, Math.round(x * 4) / 4), entier = Math.floor(quart), reste = FRACTIONS[String(quart - entier)] ?? "";
  return entier && reste ? `${entier}${INSECABLE}${reste}` : reste || String(entier);
}

export const dollars = (x: number, cents = false) =>
  x.toLocaleString("fr-CA", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).replace(/\s/g, INSECABLE) + `${INSECABLE}$`;

export const duree = (min: number) => (min < 60 ? `${min}${INSECABLE}min` : `${Math.floor(min / 60)}${INSECABLE}h${min % 60 ? `${INSECABLE}${String(min % 60).padStart(2, "0")}` : ""}`);

/** Quantité d'une ligne de recette, telle qu'on la lit en cuisinant. */
export function quantite(l: Ligne, portions: number): string {
  const n = (l.q * portions) / PORTIONS_BASE, ing = ingredient(l.id);
  if (!n) return "au goût";
  if (l.cuillere) return `${nombre(n / (l.cuillere === "soupe" ? 15 : 5))}${INSECABLE}c. à ${l.cuillere}`;
  if (ing.unite === "u") return nombre(ing.entier ? Math.ceil(n) : n) + (ing.piece ? `${INSECABLE}${ing.piece[n > 1 ? 1 : 0].replace(/(\d) /, `$1${INSECABLE}`)}` : "");
  return mesure(n, ing.unite);
}

/** « Oignons jaunes » devient « Oignon jaune » quand il en faut un seul. */
export const singulier = (nom: string) => nom.replace(/([a-zà-ÿœ]{2,})s(?![a-zà-ÿ])/gi, "$1");
export function nomLigne(l: Ligne, portions: number): string {
  const i = ingredient(l.id), n = (l.q * portions) / PORTIONS_BASE;
  return i.unite === "u" && !i.piece && n > 0 && (i.entier ? Math.ceil(n) : n) < 2 ? singulier(i.nom) : i.nom;
}
/** « Huile d'olive, huile de canola, paprika. » */
export const phrase = (mots: string[]) => `${mots.map((m, i) => (i ? minuscule(m) : m)).join(", ")}.`;

/** Grammes ou millilitres, arrondis à 5 près. */
export function mesure(n: number, unite: "g" | "ml"): string {
  if (n >= 1000) return `${(Math.round(n / 50) / 20).toLocaleString("fr-CA")}${INSECABLE}${unite === "g" ? "kg" : "L"}`;
  return `${Math.round(n / 5) * 5}${INSECABLE}${unite}`;
}

/** Remplace les quantités entre accolades dans une étape. */
export const etape = (texte: string, portions: number) =>
  texte.replace(/\{([\d,]+)\}/g, (_, x: string) => nombre((parseFloat(x.replace(",", ".")) * portions) / PORTIONS_BASE));

/** « facultatif, râpé, environ 8 » */
export const precision = (l: Ligne, portions: number) => [l.option && "facultatif", l.note && etape(l.note, portions)].filter(Boolean).join(", ");
/** Petites quantités de liquide ou d'épice, en cuillères. */
export const cuilleres = (ml: number) => (ml < 15 ? `${nombre(ml / 5)}${INSECABLE}c. à thé` : ml < 120 ? `${nombre(ml / 15)}${INSECABLE}c. à soupe` : mesure(ml, "ml"));

const enumeration = new Intl.ListFormat("fr", { type: "conjunction" });
export const liste = (mots: string[]) => enumeration.format(mots);

export const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
export const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const dateLongue = (iso: string) => {
  const [a, m, j] = iso.split("-").map(Number), t = new Date(a, m - 1, j).toLocaleDateString("fr-CA", { day: "numeric", month: "long" });
  return t.replace(/^1 /, "1er ");
};
