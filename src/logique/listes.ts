import { DEFAUT } from "../donnees/plats/defaut";
import { RECETTES, type Cuisine, type Recette } from "../donnees/recettes";
import { PAS_CHER, prixPlat, RAPIDE } from "./planifier";

export interface Liste { id: string; nom: string; description: string; plats: string[] }

const ids = (l: Recette[]) => l.map((r) => r.id);
const ou = (f: (r: Recette) => boolean) => ids(RECETTES.filter(f));
const cuisine = (...c: Cuisine[]) => ou((r) => c.includes(r.cuisine));

/** Les listes prêtes. Pour en ajouter une : un identifiant, un nom, une phrase et au moins sept plats. */
const PRETES: Liste[] = [
  { id: "defaut", nom: "Défaut", description: "Les plats de base, simples et savoureux.", plats: ids(DEFAUT) },
  { id: "tous", nom: "Tous", description: "Tout le catalogue.", plats: ids(RECETTES) },
  { id: "vegetarien", nom: "Végétarien", description: "Sans viande ni poisson.", plats: ou((r) => r.proteine === "sans viande") },
  { id: "express", nom: "Express", description: `Prêts en ${RAPIDE} minutes ou moins.`, plats: ou((r) => r.temps <= RAPIDE) },
  { id: "tranquille", nom: "Peu de travail", description: "15 minutes de travail au plus. Le reste cuit tout seul.", plats: ou((r) => r.actif <= 15) },
  { id: "budget", nom: "Petit prix", description: `${PAS_CHER} $ ou moins pour 4 portions.`, plats: ou((r) => prixPlat(r.id) <= PAS_CHER) },
  { id: "vaisselle", nom: "Peu de vaisselle", description: "Une seule poêle, casserole ou plaque à laver.", plats: ["poulet-patates", "poulet-roti", "quesadillas", "riz-poulet-mexicain", "chou-paresseux", "ragout-boeuf", "mtewem", "chorba", "soupe-poulet", "soupe-lentilles", "loubia", "tchektchouka", "frittata", "risotto-champignons", "pizza-naan", "gnocchis"] },
  { id: "mijote", nom: "Soupes et mijotés", description: "Pour les soirs froids. Encore meilleurs le lendemain.", plats: ["soupe-lentilles", "soupe-courge", "soupe-tomate", "soupe-poulet", "chorba", "chili-vege", "chili-carne", "dal-coco", "cari-pois-chiches", "loubia", "mtewem", "ragout-boeuf", "chou-paresseux", "tajine-olives", "couscous", "couscous-legumes"] },
  { id: "congeler", nom: "À congeler", description: "À cuisiner en double, pour les soirs sans courage.", plats: ou((r) => !!r.congele) },
  { id: "reconfort", nom: "Réconfort", description: "Les classiques québécois et les soupers d'enfance.", plats: ["pate-chinois", "macaroni-chinois", "pain-viande", "ragout-boeuf", "chou-paresseux", "croquettes-saumon", "mac-cheese", "poulet-roti", "poulet-pane", "lasagne-boeuf", "spaghetti-boulettes", "boulettes-creme", "sloppy-joes", "burgers", "fish-chips", "soupe-tomate", "croque-monsieur", "steak-hache"] },
  { id: "algerien", nom: "Algérien", description: "Couscous, chorba, loubia et compagnie.", plats: cuisine("algérienne") },
  { id: "asiatique", nom: "Asiatique", description: "Riz, nouilles et sauces qui collent.", plats: cuisine("asiatique") },
  { id: "italien", nom: "Italien", description: "Des pâtes, mais pas seulement.", plats: cuisine("italienne") },
  { id: "mexicain", nom: "Mexicain", description: "Tacos, bols et plats à la salsa.", plats: cuisine("mexicaine") },
  { id: "epices", nom: "Indien, grec, oriental", description: "Caris, grillades au citron, falafels.", plats: cuisine("indienne", "grecque", "orientale") },
];

/** Toutes les listes, avec les favoris de la personne juste après la liste par défaut. */
export const listes = (favoris: string[]): Liste[] => [PRETES[0], { id: "favoris", nom: "Favoris", description: "Tes plats avec un cœur.", plats: favoris }, ...PRETES.slice(1)];
export const listeDe = (id: string, favoris: string[]): Liste => listes(favoris).find((l) => l.id === id) ?? PRETES[0];
export const LISTE_CONNUE = new Set(listes([]).map((l) => l.id));
/** D'où viennent les plats tirés au hasard : la liste choisie, puis la liste par défaut s'il en manque. */
export const sources = (id: string, favoris: string[]): string[][] => [listeDe(id, favoris).plats, PRETES[0].plats];
