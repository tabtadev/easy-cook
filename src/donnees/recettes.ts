import { langue, t } from "../langue";
import { PLATS_EN } from "./en/plats";
import { DEFAUT } from "./plats/defaut";
import { POISSONS } from "./plats/poissons";
import { VEGETARIENS } from "./plats/vegetariens";
import { VIANDES } from "./plats/viandes";
import type { Base, Cuisine, Recette } from "./types";

export * from "./types";
export const RECETTES: Recette[] = [...DEFAUT, ...VEGETARIENS, ...VIANDES, ...POISSONS];
export const parId = new Map(RECETTES.map((r) => [r.id, r]));

/** Les textes du plat, dans la langue choisie. */
const traduits = new Map(RECETTES.map((r) => {
  const x = PLATS_EN[r.id];
  return [r.id, x && { ...r, nom: x.nom, court: x.court, accroche: x.accroche, conserver: x.conserver, astuce: x.astuce, ingredients: r.ingredients.map((l) => ({ ...l, note: x.notes[l.id] })), etapes: r.etapes.map((e, i) => ({ ...e, texte: x.etapes[i] })) }];
}));
export const plat = (id: string): Recette => (langue() === "en" && traduits.get(id)) || parId.get(id)!;

const BASES: Record<Base, string> = { riz: "rice", "pâtes": "pasta", patates: "potatoes", pain: "bread", tortilla: "tortilla", semoule: "couscous", gnocchis: "gnocchi", "crêpes": "crepes", nouilles: "noodles", soupe: "soup", salade: "salad", "légumes": "vegetables" };
const CUISINES: Record<Cuisine, string> = { mexicaine: "Mexican", asiatique: "Asian", indienne: "Indian", italienne: "Italian", "algérienne": "Algerian", "française": "French", orientale: "Middle Eastern", grecque: "Greek", "québécoise": "Quebec", classique: "classic" };
export const nomBase = (b: Base) => t(b, BASES[b]);
export const nomCuisine = (c: Cuisine) => t(c, CUISINES[c]);
