import { ingredient, type Ingredient } from "../donnees/ingredients";
import { PORTIONS_BASE, type Ligne } from "../donnees/recettes";
import { langue, locale, monnaie, t } from "../langue";

const INSECABLE = "\u00a0";
const FRACTIONS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

/** 1.5 devient « 1 ½ ». Au quart près sous 10, à l'unité au-dessus. */
export function nombre(x: number): string {
  if (x >= 10) return Math.round(x).toLocaleString(locale()).replace(/\s/g, INSECABLE);
  const quart = Math.max(0.25, Math.round(x * 4) / 4), entier = Math.floor(quart), reste = FRACTIONS[String(quart - entier)] ?? "";
  return entier && reste ? `${entier}${INSECABLE}${reste}` : reste || String(entier);
}

/** « 12,50 $ » en français, « $12.50 » en anglais, avec le signe de la monnaie choisie. */
export function argent(x: number, cents = false): string {
  const n = x.toLocaleString(locale(), { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).replace(/\s/g, INSECABLE), signe = monnaie() === "EUR" ? "€" : "$";
  return t(`${n}${INSECABLE}${signe}`, `${signe}${n}`);
}

export const duree = (min: number) => (min < 60 ? `${min}${INSECABLE}min` : `${Math.floor(min / 60)}${INSECABLE}h${min % 60 ? `${INSECABLE}${t(String(min % 60).padStart(2, "0"), `${min % 60}${INSECABLE}min`)}` : ""}`);

/** « 2 boîtes de 540 ml », mais « 2 × 540 ml cans » : sans la croix, on lirait 2540. */
export const compter = (n: string, nom: string) => (nom ? `${n}${INSECABLE}${/^\d/.test(nom) ? `×${INSECABLE}` : ""}${nom.replace(/(\d) /g, `$1${INSECABLE}`)}` : n);

/** Quantité d'une ligne de recette, telle qu'on la lit en cuisinant. */
export function quantite(l: Ligne, portions: number): string {
  const n = (l.q * portions) / PORTIONS_BASE, ing = ingredient(l.id);
  if (!n) return t("au goût", "to taste");
  if (l.cuillere) return `${nombre(n / (l.cuillere === "soupe" ? 15 : 5))}${INSECABLE}${l.cuillere === "soupe" ? t("c. à soupe", "tbsp") : t("c. à thé", "tsp")}`;
  if (ing.unite === "u") return compter(nombre(ing.entier ? Math.ceil(n) : n), ing.piece?.[n > 1 ? 1 : 0] ?? "");
  return mesure(n, ing.unite);
}

/** Un seul : la règle du français, ou le mot écrit dans les données. */
export const nomUn = (i: Ingredient) => i.un ?? singulier(i.nom);
/** « Oignons jaunes » devient « Oignon jaune » quand il en faut un seul. */
export const singulier = (nom: string) => nom.replace(/([a-zà-ÿœ]{2,})s(?![a-zà-ÿ])/gi, "$1");
/** Un oignon et demi : singulier en français, pluriel en anglais. */
const auSingulier = (n: number) => (langue() === "fr" ? n < 2 : n <= 1);
export function nomLigne(l: Ligne, portions: number): string {
  const i = ingredient(l.id), n = (l.q * portions) / PORTIONS_BASE;
  return i.unite === "u" && !i.piece && n > 0 && auSingulier(i.entier ? Math.ceil(n) : n) ? nomUn(i) : i.nom;
}
/** « Huile d'olive, huile de canola, paprika. » */
export const phrase = (mots: string[]) => `${mots.map((m, i) => (i ? minuscule(m) : m)).join(", ")}.`;

/** Grammes ou millilitres, arrondis à 5 près. */
export function mesure(n: number, unite: "g" | "ml"): string {
  if (n >= 1000) return `${(Math.round(n / 50) / 20).toLocaleString(locale())}${INSECABLE}${unite === "g" ? "kg" : "L"}`;
  return `${Math.round(n / 5) * 5}${INSECABLE}${unite}`;
}

const MESURES = "tasse|cuillère|cup|tablespoon";
/** Remplace les quantités entre accolades dans une étape, et accorde la mesure : « ½ tasse », « 2 tasses ». Avec les prix de France, le four est en °C. */
export function etape(texte: string, portions: number): string {
  const s = texte.replace(new RegExp(`\\{([\\d,]+)\\}(?:( )(${MESURES})s?)?`, "g"), (_, x: string, espace = "", mot?: string) => {
    const n = (parseFloat(x.replace(",", ".")) * portions) / PORTIONS_BASE;
    return nombre(n) + espace + (mot ? mot + (n > 1 ? "s" : "") : "");
  });
  return monnaie() === "EUR" ? s.replace(/(\d+) °F/g, (_, f: string) => `${Math.round((Number(f) - 32) / 18) * 10} °C`) : s;
}

/** « facultatif, râpé, environ 8 » */
export const precision = (l: Ligne, portions: number) => [l.option && t("facultatif", "optional"), l.note && etape(l.note, portions)].filter(Boolean).join(", ");
/** Petites quantités de liquide ou d'épice, en cuillères. */
export const cuilleres = (ml: number) => (ml < 15 ? `${nombre(ml / 5)}${INSECABLE}${t("c. à thé", "tsp")}` : ml < 120 ? `${nombre(ml / 15)}${INSECABLE}${t("c. à soupe", "tbsp")}` : mesure(ml, "ml"));

const enumeration = { fr: new Intl.ListFormat("fr", { type: "conjunction" }), en: new Intl.ListFormat("en", { type: "conjunction" }) };
export const liste = (mots: string[]) => enumeration[langue()].format(mots);

/** En milieu de phrase. En anglais, « Dijon » ou « Italian » gardent leur majuscule. */
export const minuscule = (s: string) => (langue() === "en" && /^(Dijon|Italian|Caesar|Dried Chinese)\b/.test(s) ? s.replace(/^Dried/, "dried") : s.charAt(0).toLowerCase() + s.slice(1));
export const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const dateLongue = (iso: string) => {
  const [a, m, j] = iso.split("-").map(Number);
  return new Date(a, m - 1, j).toLocaleDateString(t("fr-CA", "en-US"), { day: "numeric", month: "long" }).replace(/^1 /, "1er ");
};
