import { useSyncExternalStore } from "react";
import { ingredient, INGREDIENTS, type IdIngredient } from "../donnees/ingredients";
import { parId } from "../donnees/recettes";
import { faireListe, stockApres, type Choix, type Stock } from "./epicerie";
import { LISTE_CONNUE, sources } from "./listes";
import { MEMOIRE, planifier, remplacer } from "./planifier";

export interface Semaine {
  debut: string;
  plats: string[];
  gardes: string[];
  refuses: string[];
  validee: boolean;
  choix: Choix;
  /** Articles mis dans le panier, avec la quantité prise : si le menu change, on sait s'il en manque. */
  coches: Partial<Record<IdIngredient, number>>;
  cuisines: string[];
}
export interface Etat {
  version: 1;
  nombre: number;
  portions: number;
  /** Liste où l'on pige au hasard. */
  liste: string;
  semaine: Semaine;
  historique: { debut: string; plats: string[] }[];
  stock: Stock;
  favoris: string[];
  exclus: string[];
}

const CLE = "popote";
export const MIN_PLATS = 1, MAX_PLATS = 7;
export const isoLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const plusJours = (iso: string, n: number) => { const [a, m, j] = iso.split("-").map(Number); return isoLocal(new Date(a, m - 1, j + n)); };

/** Lundi de la semaine à planifier. Dès le vendredi, on pense à la suivante. */
export function lundiAPlanifier(d = new Date()): string {
  const jour = (d.getDay() + 6) % 7;
  return isoLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate() - jour + (jour >= 4 ? 7 : 0)));
}

const reglages = (e: Omit<Etat, "semaine">) => ({ sources: sources(e.liste, e.favoris), historique: e.historique.map((s) => s.plats), favoris: e.favoris, exclus: e.exclus });
const semaineVide = (debut: string, plats: string[], choix: Choix = {}): Semaine => ({ debut, plats, gardes: [], refuses: [], validee: false, choix, coches: {}, cuisines: [] });

export function etatInitial(): Etat {
  const base = { version: 1 as const, nombre: 3, portions: 4, liste: "defaut", historique: [], stock: {}, favoris: [], exclus: [] };
  return { ...base, semaine: semaineVide(lundiAPlanifier(), planifier({ ...reglages(base), nombre: 3 })) };
}

/** Avant, une case cochée ne retenait pas la quantité : on la retrouve. */
function lireCoches(e: Etat, connu: (id: string) => boolean): Semaine["coches"] {
  const c: unknown = e.semaine.coches;
  if (!Array.isArray(c)) return Object.fromEntries(Object.entries(e.semaine.coches).filter(([id]) => connu(id)));
  return Object.fromEntries(faireListe(e.semaine.plats, e.portions, e.semaine.choix, e.stock).filter((a) => c.includes(a.id)).map((a) => [a.id, a.achat]));
}

/** Rejette ce qui ne correspond plus aux recettes, au lieu de planter. */
export function lire(texte: string | null): Etat {
  try {
    const e = JSON.parse(texte ?? "") as Etat, connu = (id: string) => parId.has(id);
    if (e.version !== 1 || !Array.isArray(e.semaine?.plats) || !e.semaine.plats.length || !e.semaine.plats.every(connu)) return etatInitial();
    const ing = (id: string) => id in INGREDIENTS;
    return {
      ...e, liste: LISTE_CONNUE.has(e.liste) ? e.liste : "defaut", favoris: e.favoris.filter(connu), exclus: e.exclus.filter(connu),
      historique: e.historique.map((s) => ({ ...s, plats: s.plats.filter(connu) })),
      stock: Object.fromEntries(Object.entries(e.stock).filter(([id]) => ing(id))),
      // une proposition jamais validée suit le calendrier
      semaine: { ...e.semaine, debut: e.semaine.validee || e.semaine.debut > lundiAPlanifier() ? e.semaine.debut : lundiAPlanifier(), coches: lireCoches(e, ing), choix: Object.fromEntries(Object.entries(e.semaine.choix).filter(([id]) => ing(id))) },
    };
  } catch { return etatInitial(); }
}

export type Action =
  | { type: "changer"; place: number }
  | { type: "choisir"; place: number; id: string }
  | { type: "garder" | "cuisine" | "favori" | "exclure"; id: string }
  | { type: "ajouter" | "retirer"; id: string }
  /** Les plats choisis à la main ; avec `completer`, le reste est tiré au hasard. */
  | { type: "composer"; plats: string[]; completer?: boolean }
  | { type: "toutChanger" | "valider" | "nouvelleSemaine" | "effacer" }
  | { type: "liste"; id: string }
  | { type: "nombre" | "portions"; n: number }
  | { type: "cocher"; id: IdIngredient; achat: number }
  | { type: "lieu"; id: IdIngredient; lieu: "acheter" | "maison" | null }
  | { type: "partage"; plats: string[]; portions: number };

const bascule = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);

export function reduire(e: Etat, a: Action): Etat {
  const s = e.semaine, maj = (x: Partial<Semaine>): Etat => ({ ...e, semaine: { ...s, ...x } });
  /** Change le menu. Une fois la semaine validée, le nombre habituel de plats ne bouge plus. */
  const menu = (plats: string[], x: Partial<Semaine> = {}): Etat => ({
    ...e, nombre: s.validee ? e.nombre : plats.length,
    semaine: { ...s, plats, gardes: s.gardes.filter((id) => plats.includes(id)), cuisines: s.cuisines.filter((id) => plats.includes(id)), ...x },
  });
  switch (a.type) {
    case "changer": {
      const ancien = s.plats[a.place], nouveau = remplacer(s.plats, a.place, { ...reglages(e), refuses: s.refuses });
      return menu(s.plats.map((id, i) => (i === a.place ? nouveau : id)), { refuses: [...s.refuses.filter((x) => x !== ancien), ancien].slice(-20) });
    }
    case "choisir": return s.plats.includes(a.id) ? e : menu(s.plats.map((id, i) => (i === a.place ? a.id : id)), { gardes: [...s.gardes.filter((x) => x !== s.plats[a.place]), a.id] });
    case "ajouter": return s.plats.includes(a.id) || s.plats.length >= MAX_PLATS ? e : menu([...s.plats, a.id], { gardes: [...s.gardes, a.id] });
    case "retirer": return s.plats.length <= MIN_PLATS ? e : menu(s.plats.filter((id) => id !== a.id));
    case "composer": {
      const choisis = [...new Set(a.plats)].slice(0, MAX_PLATS);
      if (!choisis.length) return e;
      return menu(a.completer && choisis.length < e.nombre ? planifier({ ...reglages(e), nombre: e.nombre, refuses: s.refuses, gardes: choisis }) : choisis, { gardes: choisis });
    }
    case "garder": return maj({ gardes: bascule(s.gardes, a.id) });
    case "toutChanger": {
      const gardes = s.gardes.length < s.plats.length ? s.gardes : []; // tout est gardé : « tout changer » veut dire tout
      const refuses = [...s.refuses, ...s.plats.filter((id) => !gardes.includes(id))].slice(-20);
      return menu(planifier({ ...reglages(e), nombre: s.plats.length, refuses, gardes: s.plats.map((id) => (gardes.includes(id) ? id : null)) }), { refuses, gardes });
    }
    case "liste": {
      const suite = { ...e, liste: a.id };
      // un menu validé ou choisi à la main ne bouge pas : la liste servira au prochain tirage
      return s.validee || s.plats.every((id) => s.gardes.includes(id)) ? suite : reduire(suite, { type: "toutChanger" });
    }
    case "nombre": {
      // on enlève d'abord ce qui n'est ni cuisiné ni gardé, en partant de la fin
      const n = Math.min(MAX_PLATS, Math.max(MIN_PLATS, a.n)), poids = (id: string) => 2 * Number(s.cuisines.includes(id)) + Number(s.gardes.includes(id));
      const restent = [...s.plats].sort((x, y) => poids(y) - poids(x)).slice(0, n);
      return menu(n < s.plats.length ? s.plats.filter((id) => restent.includes(id)) : planifier({ ...reglages(e), nombre: n, refuses: s.refuses, gardes: s.plats }));
    }
    case "portions": return { ...e, portions: Math.min(8, Math.max(2, a.n)) };
    case "valider": return maj({ validee: true });
    case "nouvelleSemaine": {
      const debut = [lundiAPlanifier(), plusJours(s.debut, 7)].sort().at(-1)!;
      if (!s.validee) return { ...e, semaine: semaineVide(lundiAPlanifier(), planifier({ ...reglages(e), nombre: e.nombre, refuses: s.plats }), s.choix) };
      const historique = [{ debut: s.debut, plats: s.plats }, ...e.historique].slice(0, MEMOIRE);
      const stock = stockApres(faireListe(s.plats, e.portions, s.choix, e.stock), e.stock);
      // les armoires restent telles que la personne les a décrites ; le reste suit le stock
      const choix = Object.fromEntries(Object.entries(s.choix).filter(([id, v]) => v === "maison" && ingredient(id as IdIngredient).placard)) as Choix;
      return { ...e, historique, stock, semaine: semaineVide(debut, planifier({ ...reglages({ ...e, historique }), nombre: e.nombre }), choix) };
    }
    case "cocher": {
      const { [a.id]: pris = 0, ...reste } = s.coches;
      return maj({ coches: pris >= a.achat ? reste : { ...reste, [a.id]: a.achat } });
    }
    case "lieu": {
      const { [a.id]: _, ...reste } = s.choix, { [a.id]: __, ...coches } = s.coches;
      return maj({ choix: a.lieu ? { ...reste, [a.id]: a.lieu } : reste, coches });
    }
    case "cuisine": return maj({ cuisines: bascule(s.cuisines, a.id) });
    case "favori": return { ...e, favoris: bascule(e.favoris, a.id), exclus: e.exclus.filter((x) => x !== a.id) };
    case "exclure": return { ...e, exclus: bascule(e.exclus, a.id), favoris: e.favoris.filter((x) => x !== a.id) };
    case "partage": return { ...e, nombre: a.plats.length, portions: a.portions, semaine: semaineVide(lundiAPlanifier(), a.plats) };
    case "effacer": return etatInitial();
  }
}

// ---------- magasin ----------
const stockage = typeof localStorage === "undefined" ? null : localStorage;
let etat = lire(stockage?.getItem(CLE) ?? null);
const abonnes = new Set<() => void>();
const enregistrer = () => { try { stockage?.setItem(CLE, JSON.stringify(etat)); } catch { /* navigation privée : on continue sans mémoire */ } };
if (stockage && !stockage.getItem(CLE)) enregistrer(); // la première proposition doit survivre à un rechargement

const remplacerEtat = (e: Etat) => { etat = e; enregistrer(); abonnes.forEach((f) => f()); };
/** Applique une action et renvoie de quoi l'annuler. */
export function agir(a: Action): () => void {
  const avant = etat;
  remplacerEtat(reduire(etat, a));
  return () => remplacerEtat(avant);
}
if (typeof window !== "undefined") window.addEventListener("storage", (ev) => { if (ev.key === CLE) { etat = lire(ev.newValue); abonnes.forEach((f) => f()); } });

export const lireEtat = () => etat;
export const useEtat = () => useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => etat);
