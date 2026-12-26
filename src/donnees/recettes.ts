import { DEFAUT } from "./plats/defaut";
import { POISSONS } from "./plats/poissons";
import { VEGETARIENS } from "./plats/vegetariens";
import { VIANDES } from "./plats/viandes";
import type { Recette } from "./types";

export * from "./types";
export const RECETTES: Recette[] = [...DEFAUT, ...VEGETARIENS, ...VIANDES, ...POISSONS];
export const parId = new Map(RECETTES.map((r) => [r.id, r]));
