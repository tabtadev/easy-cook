import { ingredient } from "../donnees/ingredients";
import { parId, RECETTES, type Recette } from "../donnees/recettes";
import { monnaie, t, type Monnaie } from "../langue";
import { coutRecette } from "./epicerie";
import { argent } from "./format";

/** Pour 4 portions. Dans chaque monnaie, environ un plat sur quatre est « pas cher » et un sur cinq est « cher ». */
const SEUILS: Record<Monnaie, { pasCher: number; cher: number }> = { CAD: { pasCher: 12, cher: 19 }, EUR: { pasCher: 10, cher: 16 } };
export const seuils = () => SEUILS[monnaie()];
export const RAPIDE = 25;
/** Semaines passées qu'on garde pour varier. */
export const MEMOIRE = 40;

export interface Reglages {
  nombre: number;
  /** Listes où piger, par ordre de préférence : la deuxième ne sert que si la première est trop courte. */
  sources?: string[][];
  /** Plats à garder, et leur place dans la semaine. */
  gardes?: (string | null)[];
  /** Semaines passées, de la plus récente à la plus ancienne. */
  historique?: string[][];
  exclus?: string[];
  favoris?: string[];
  /** Plats déjà refusés cette semaine. */
  refuses?: string[];
  hasard?: () => number;
}

const prix = new Map<Monnaie, Map<string, number>>();
/** Prix pour 4 portions, dans la monnaie choisie. Calculé une fois : le tirage le demande des milliers de fois. */
export function prixPlat(id: string): number {
  let m = prix.get(monnaie());
  if (!m) prix.set(monnaie(), (m = new Map(RECETTES.map((r) => [r.id, coutRecette(r)]))));
  return m.get(id) ?? 0;
}

/** Ingrédients frais qu'on achète en trop grand format pour un seul plat. */
const perissables = (r: Recette) => r.ingredients.filter((l) => {
  const i = ingredient(l.id);
  return !l.option && i.format && !i.garde && l.q % i.format.contenu !== 0;
}).map((l) => l.id);

export function partages(plats: Recette[]): string[] {
  const vus = new Map<string, number>();
  plats.forEach((r) => perissables(r).forEach((id) => vus.set(id, (vus.get(id) ?? 0) + 1)));
  return [...vus].filter(([, n]) => n > 1).map(([id]) => id);
}

const doublons = (l: string[]) => l.length - new Set(l).size;

/** Plus c'est bas, meilleure est la semaine. `anciennete` : nombre de semaines depuis la dernière fois. */
function penalite(plats: Recette[], g: Reglages, anciennete: Map<string, number>): number {
  const { pasCher, cher } = seuils(), chers = plats.filter((r) => prixPlat(r.id) >= cher).length, cherRecent = [...anciennete].some(([id, il]) => il < 2 && prixPlat(id) >= cher);
  // le temps de faire le tour de la liste : plus elle est longue, plus un plat attend avant de revenir
  const tour = Math.min(MEMOIRE, Math.max(12, Math.ceil((g.sources?.[0]?.length ?? RECETTES.length) / g.nombre)));
  let p = 0;
  for (const r of plats) {
    const il = anciennete.get(r.id) ?? Math.max(tour, g.historique?.length ?? 0);
    p += il < 2 ? 100 : Math.max(-30, 40 * (1 - il / tour)); // passé un tour complet, un plat oublié devient prioritaire
  }
  p += 60 * plats.filter((r) => g.refuses?.includes(r.id)).length;
  p += 40 * doublons(plats.map((r) => `${r.proteine} ${r.base}`));
  p += 9 * doublons(plats.map((r) => r.proteine)) + 8 * doublons(plats.map((r) => r.base)) + 8 * doublons(plats.map((r) => r.cuisine));
  p += plats.some((r) => prixPlat(r.id) <= pasCher) ? 0 : 25;
  p += 35 * Math.max(0, chers - 1) + (chers && cherRecent ? 15 : 0);
  p += 10 * Math.max(0, plats.filter((r) => r.temps > 45).length - 1);
  p -= 4 * plats.filter((r) => g.favoris?.includes(r.id)).length + 3 * partages(plats).length;
  return p;
}

/** Ce qu'on peut tirer : `surs` sort à coup sûr (toute la liste y passe), `choix` est tiré au hasard. */
function pige(manque: number, pris: Set<string | null>, g: Reglages) {
  const tous = RECETTES.map((r) => r.id), surs: string[] = [];
  let choix: string[] = [];
  for (const [i, source] of [...(g.sources ?? []), tous, tous].entries()) {
    // en tout dernier recours, même un plat mis de côté vaut mieux qu'une semaine vide
    const dernier = i > (g.sources?.length ?? 0);
    choix = source.filter((id) => !pris.has(id) && !surs.includes(id) && (dernier || !g.exclus?.includes(id)));
    if (surs.length + choix.length >= manque) break;
    surs.push(...choix);
  }
  return { surs, choix };
}

/** Tire beaucoup de semaines au hasard et garde la meilleure : toujours un résultat, jamais deux fois le même chemin. */
export function planifier(g: Reglages): string[] {
  const hasard = g.hasard ?? Math.random, places = Array.from({ length: g.nombre }, (_, i) => g.gardes?.[i] ?? null);
  const { surs, choix } = pige(places.filter((x) => !x).length, new Set(places), g);
  const anciennete = new Map<string, number>();
  g.historique?.forEach((s, il) => s.forEach((id) => { if (!anciennete.has(id)) anciennete.set(id, il); }));
  let meilleur: string[] = [], score = Infinity;
  for (let essai = 0; essai < 500; essai++) {
    const premiers = [...surs], reste = [...choix];
    const tirer = () => { const l = premiers.length ? premiers : reste; return l.splice(Math.floor(hasard() * l.length), 1)[0]; };
    const ids = places.map((x) => x ?? tirer());
    const s = penalite(ids.map((id) => parId.get(id)!), g, anciennete) + hasard() * 14; // assez de jeu pour que tout le catalogue sorte
    if (s < score) { score = s; meilleur = ids; }
  }
  return meilleur;
}

/** Remplace un seul plat, en gardant les autres. */
export function remplacer(plats: string[], place: number, g: Omit<Reglages, "nombre" | "gardes">): string {
  const refuses = [...(g.refuses ?? []), plats[place]], liste = g.sources?.[0] ?? RECETTES.map((r) => r.id);
  // toute la liste a été refusée : on recommence le tour, sans reproposer le plat qu'on enlève
  const restants = liste.some((id) => !plats.includes(id) && !g.exclus?.includes(id) && !refuses.includes(id));
  return planifier({ ...g, refuses: restants ? refuses : [plats[place]], nombre: plats.length, gardes: plats.map((id, i) => (i === place ? null : id)), exclus: [...(g.exclus ?? []), plats[place]] })[place];
}

/** Une phrase qui dit pourquoi ces plats vont ensemble. */
export function raisons(ids: string[]): string[] {
  const { pasCher } = seuils(), plats = ids.map((id) => parId.get(id)!), out: string[] = [], bas = plats.filter((r) => prixPlat(r.id) <= pasCher).length, vite = plats.filter((r) => r.temps <= RAPIDE).length;
  if (doublons(plats.map((r) => r.proteine)) === 0 && plats.length > 1) out.push(t("jamais deux fois la même viande", "never the same meat twice"));
  if (bas) out.push(bas > 1 ? t(`${bas} plats à ${argent(pasCher)} ou moins`, `${bas} dishes at ${argent(pasCher)} or less`) : t(`un plat à ${argent(pasCher)} ou moins`, `one dish at ${argent(pasCher)} or less`));
  if (vite) out.push(vite > 1 ? t(`${vite} soupers prêts en ${RAPIDE} minutes`, `${vite} dinners ready in ${RAPIDE} minutes`) : t(`un souper prêt en ${RAPIDE} minutes`, `one dinner ready in ${RAPIDE} minutes`));
  const p = partages(plats).map((id) => ingredient(id as never).nom.toLowerCase().replace(/ \(.*/, ""));
  if (p.length) out.push(t(`${p[0]} : acheté une fois, utilisé deux fois`, `${p[0]}: bought once, used twice`));
  return out;
}
