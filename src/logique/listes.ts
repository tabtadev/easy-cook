import { DEFAUT } from "../donnees/plats/defaut";
import { RECETTES, type Cuisine, type Recette } from "../donnees/recettes";
import { langue, monnaie, t } from "../langue";
import { argent } from "./format";
import { prixPlat, RAPIDE, seuils } from "./planifier";

export interface Liste { id: string; nom: string; description: string; plats: string[] }

const ids = (l: Recette[]) => l.map((r) => r.id);
const ou = (f: (r: Recette) => boolean) => ids(RECETTES.filter(f));
const cuisine = (...c: Cuisine[]) => ou((r) => c.includes(r.cuisine));

/** Les listes prêtes. Pour en ajouter une : un identifiant, un nom, une phrase et au moins sept plats. */
const composer = (): Liste[] => [
  { id: "defaut", nom: t("Défaut", "Default"), description: t("Les plats de base, simples et savoureux.", "The everyday dishes, simple and tasty."), plats: ids(DEFAUT) },
  { id: "tous", nom: t("Tous", "All"), description: t("Tout le catalogue.", "The whole catalogue."), plats: ids(RECETTES) },
  { id: "vegetarien", nom: t("Végétarien", "Vegetarian"), description: t("Sans viande ni poisson.", "No meat, no fish."), plats: ou((r) => r.proteine === "sans viande") },
  { id: "express", nom: t("Express", "Express"), description: t(`Prêts en ${RAPIDE} minutes ou moins.`, `Ready in ${RAPIDE} minutes or less.`), plats: ou((r) => r.temps <= RAPIDE) },
  { id: "tranquille", nom: t("Peu de travail", "Low effort"), description: t("15 minutes de travail au plus. Le reste cuit tout seul.", "15 minutes of work at most. The rest cooks on its own."), plats: ou((r) => r.actif <= 15) },
  { id: "budget", nom: t("Petit prix", "Budget"), description: t(`${argent(seuils().pasCher)} ou moins pour 4 portions.`, `${argent(seuils().pasCher)} or less for 4 servings.`), plats: ou((r) => prixPlat(r.id) <= seuils().pasCher) },
  { id: "vaisselle", nom: t("Peu de vaisselle", "Few dishes"), description: t("Une seule poêle, casserole ou plaque à laver.", "A single pan, pot or tray to wash."), plats: ["poulet-patates", "poulet-roti", "quesadillas", "riz-poulet-mexicain", "chou-paresseux", "ragout-boeuf", "mtewem", "chorba", "soupe-poulet", "soupe-lentilles", "loubia", "tchektchouka", "frittata", "risotto-champignons", "pizza-naan", "gnocchis"] },
  { id: "mijote", nom: t("Soupes et mijotés", "Soups and stews"), description: t("Pour les soirs froids. Encore meilleurs le lendemain.", "For cold nights. Even better the next day."), plats: ["soupe-lentilles", "soupe-courge", "soupe-tomate", "soupe-poulet", "chorba", "chili-vege", "chili-carne", "dal-coco", "cari-pois-chiches", "loubia", "mtewem", "ragout-boeuf", "chou-paresseux", "tajine-olives", "couscous", "couscous-legumes"] },
  { id: "congeler", nom: t("À congeler", "Freezer"), description: t("À cuisiner en double, pour les soirs sans courage.", "Cook double, for nights when you have no energy."), plats: ou((r) => !!r.congele) },
  { id: "reconfort", nom: t("Réconfort", "Comfort food"), description: t("Les classiques québécois et les soupers d'enfance.", "Quebec classics and childhood dinners."), plats: ["pate-chinois", "macaroni-chinois", "pain-viande", "ragout-boeuf", "chou-paresseux", "croquettes-saumon", "mac-cheese", "poulet-roti", "poulet-pane", "lasagne-boeuf", "spaghetti-boulettes", "boulettes-creme", "sloppy-joes", "burgers", "fish-chips", "soupe-tomate", "croque-monsieur", "steak-hache"] },
  { id: "algerien", nom: t("Algérien", "Algerian"), description: t("Couscous, chorba, loubia et compagnie.", "Couscous, chorba, loubia and friends."), plats: cuisine("algérienne") },
  { id: "asiatique", nom: t("Asiatique", "Asian"), description: t("Riz, nouilles et sauces qui collent.", "Rice, noodles and sticky sauces."), plats: cuisine("asiatique") },
  { id: "italien", nom: t("Italien", "Italian"), description: t("Des pâtes, mais pas seulement.", "Pasta, but not only."), plats: cuisine("italienne") },
  { id: "mexicain", nom: t("Mexicain", "Mexican"), description: t("Tacos, bols et plats à la salsa.", "Tacos, bowls and salsa dishes."), plats: cuisine("mexicaine") },
  { id: "epices", nom: t("Indien, grec, oriental", "Indian, Greek, Middle Eastern"), description: t("Caris, grillades au citron, falafels.", "Curries, lemony grills, falafel."), plats: cuisine("indienne", "grecque", "orientale") },
];

/** Les noms suivent la langue, et « Petit prix » suit la monnaie. */
const faites = new Map<string, Liste[]>();
function pretes(): Liste[] {
  const cle = langue() + monnaie();
  if (!faites.has(cle)) faites.set(cle, composer());
  return faites.get(cle)!;
}

/** Toutes les listes, avec les favoris de la personne juste après la liste par défaut. */
export function listes(favoris: string[]): Liste[] {
  const [defaut, ...autres] = pretes();
  return [defaut, { id: "favoris", nom: t("Favoris", "Favourites"), description: t("Tes plats avec un cœur.", "The dishes you hearted."), plats: favoris }, ...autres];
}
export const listeDe = (id: string, favoris: string[]): Liste => listes(favoris).find((l) => l.id === id) ?? pretes()[0];
export const LISTE_CONNUE = new Set(listes([]).map((l) => l.id));
/** D'où viennent les plats tirés au hasard : la liste choisie, puis la liste par défaut s'il en manque. */
export const sources = (id: string, favoris: string[]): string[][] => [listeDe(id, favoris).plats, ids(DEFAUT)];
