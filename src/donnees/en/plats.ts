import type { TexteAnglais } from "./aides";
import { DEFAUT_EN } from "./defaut";
import { POISSONS_EN } from "./poissons";
import { VEGETARIENS_EN } from "./vegetariens";
import { VIANDES_EN } from "./viandes";

/** Le texte anglais de chaque plat. Quantités, temps et dessins restent dans la version française. */
export const PLATS_EN: Record<string, TexteAnglais> = { ...DEFAUT_EN, ...VEGETARIENS_EN, ...VIANDES_EN, ...POISSONS_EN };
