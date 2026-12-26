import { langue, monnaie, t } from "../langue";
import { INGREDIENTS_EN } from "./en/ingredients";
import { PRIX_FRANCE } from "./prix-france";

// Prix : moyennes du Québec en octobre 2026, Statistique Canada, tableau 18-10-0245-01.
// `estime` marque un prix deviné, faute de donnée officielle. Les euros sont dans prix-france.ts, l'anglais dans en/ingredients.ts.

export const RAYONS = [
  "Fruits et légumes",
  "Viandes et poissons",
  "Produits laitiers et œufs",
  "Boulangerie",
  "Pâtes, riz et conserves",
  "Sauces et condiments",
  "Épices",
  "Surgelés",
] as const;
export type Rayon = (typeof RAYONS)[number];
const RAYONS_EN: Record<Rayon, string> = {
  "Fruits et légumes": "Fruit and vegetables", "Viandes et poissons": "Meat and fish", "Produits laitiers et œufs": "Dairy and eggs", "Boulangerie": "Bakery",
  "Pâtes, riz et conserves": "Pasta, rice and cans", "Sauces et condiments": "Sauces and condiments", "Épices": "Spices", "Surgelés": "Frozen",
};
export const nomRayon = (r: Rayon) => t(r, RAYONS_EN[r]);

/** Unité de base : grammes, millilitres, ou pièces. */
export type Unite = "g" | "ml" | "u";

export interface Ingredient {
  nom: string;
  /** Au singulier, là où la règle du français ne s'applique pas. */
  un?: string;
  rayon: Rayon;
  unite: Unite;
  /** Nom de la pièce, au singulier et au pluriel : « gousse », « gousses ». */
  piece?: [string, string];
  /** Ce qu'on achète. Sans format, l'article se vend au poids et le prix est au kilo. */
  format?: { contenu: number; nom: string; pluriel?: string };
  prix: number;
  estime?: boolean;
  /** Se garde des semaines : le reste sert aux semaines suivantes. */
  garde?: boolean;
  /** Presque tout le monde en a. On demande de vérifier au lieu de le mettre dans la liste. */
  placard?: boolean;
  /** Ne se coupe pas : on arrondit à la pièce au-dessus. */
  entier?: boolean;
}

const FL = "Fruits et légumes", VP = "Viandes et poissons", PL = "Produits laitiers et œufs", BO = "Boulangerie";
const PR = "Pâtes, riz et conserves", SC = "Sauces et condiments", EP = "Épices", SU = "Surgelés";

const sac = (contenu: number, nom: string, pluriel?: string) => ({ contenu, nom, pluriel });
const epice = (nom: string, placard = false): Ingredient => ({ nom, rayon: EP, unite: "ml", format: sac(90, "petit pot", "petits pots"), prix: 3.49, estime: true, garde: true, placard });
const pates = (nom: string): Ingredient => ({ nom, rayon: PR, unite: "g", format: sac(500, "paquet de 500 g", "paquets de 500 g"), prix: 3.31, garde: true });
const boite = (nom: string, format: string, prix: number, estime = false): Ingredient => ({ nom, rayon: PR, unite: "u", piece: [`boîte de ${format}`, `boîtes de ${format}`], format: sac(1, `boîte de ${format}`, `boîtes de ${format}`), prix, estime, garde: true });

export const INGREDIENTS = {
  // Fruits et légumes
  oignon: { nom: "Oignons jaunes", rayon: FL, unite: "u", format: sac(9, "sac de 1,36 kg", "sacs de 1,36 kg"), prix: 3.17, garde: true },
  oignonVert: { nom: "Oignons verts", rayon: FL, unite: "u", piece: ["tige", "tiges"], format: sac(7, "botte", "bottes"), prix: 1.49, estime: true },
  ail: { nom: "Ail", rayon: FL, unite: "u", piece: ["gousse", "gousses"], format: sac(10, "tête", "têtes"), prix: 0.99, estime: true, garde: true },
  gingembre: { nom: "Gingembre frais", rayon: FL, unite: "g", format: sac(60, "morceau de 60 g", "morceaux de 60 g"), prix: 0.79, estime: true, garde: true },
  poivron: { nom: "Poivrons", rayon: FL, unite: "u", format: sac(1, ""), prix: 1.19 },
  carotte: { nom: "Carottes", rayon: FL, unite: "u", format: sac(13, "sac de 1,36 kg", "sacs de 1,36 kg"), prix: 2.44, garde: true },
  patate: { nom: "Patates", rayon: FL, unite: "g", format: sac(4540, "sac de 4,54 kg", "sacs de 4,54 kg"), prix: 5.0, garde: true },
  brocoli: { nom: "Brocolis", rayon: FL, unite: "u", format: sac(1, ""), prix: 2.28 },
  champignon: { nom: "Champignons", rayon: FL, unite: "g", format: sac(227, "barquette de 227 g", "barquettes de 227 g"), prix: 2.13 },
  tomate: { nom: "Tomates", rayon: FL, unite: "u", format: sac(1, ""), prix: 0.89 },
  tomateCerise: { nom: "Tomates cerises", rayon: FL, unite: "g", format: sac(283, "barquette de 283 g", "barquettes de 283 g"), prix: 3.99, estime: true },
  romaine: { nom: "Laitues romaines", rayon: FL, unite: "u", format: sac(1, ""), prix: 2.96 },
  concombre: { nom: "Concombres", rayon: FL, unite: "u", format: sac(1, ""), prix: 1.64 },
  citron: { nom: "Citrons", rayon: FL, unite: "u", format: sac(1, ""), prix: 1.09 },
  lime: { nom: "Limes", rayon: FL, unite: "u", format: sac(1, ""), prix: 0.8 },
  asperge: { nom: "Asperges", rayon: FL, unite: "u", piece: ["botte", "bottes"], format: sac(1, "botte", "bottes"), prix: 4.99, estime: true },
  courgette: { nom: "Courgettes", rayon: FL, unite: "u", format: sac(1, ""), prix: 1.3, estime: true },
  navet: { nom: "Navets blancs", rayon: FL, unite: "u", format: sac(1, ""), prix: 1.0, estime: true },
  coriandre: { nom: "Coriandre fraîche", rayon: FL, unite: "u", piece: ["botte", "bottes"], format: sac(1, "botte", "bottes"), prix: 1.49, estime: true },
  persil: { nom: "Persil frais", rayon: FL, unite: "u", piece: ["botte", "bottes"], format: sac(1, "botte", "bottes"), prix: 1.49, estime: true },
  celeri: { nom: "Céleri", rayon: FL, unite: "u", piece: ["branche", "branches"], format: sac(8, "pied", "pieds"), prix: 2.27 },
  chou: { nom: "Chou vert", rayon: FL, unite: "g", format: sac(1000, "petit chou d'environ 1 kg", "petits choux d'environ 1 kg"), prix: 2.03, garde: true },
  avocat: { nom: "Avocats", rayon: FL, unite: "u", format: sac(1, ""), prix: 1.52 },
  aubergine: { nom: "Aubergines", rayon: FL, unite: "u", format: sac(1, ""), prix: 2.49, estime: true },
  courge: { nom: "Courge musquée", rayon: FL, unite: "g", format: sac(1200, "courge d'environ 1,2 kg", "courges d'environ 1,2 kg"), prix: 3.97, garde: true },
  patateDouce: { nom: "Patates douces", rayon: FL, unite: "g", prix: 4.35 },
  epinard: { nom: "Jeunes épinards", rayon: FL, unite: "g", format: sac(142, "contenant de 142 g", "contenants de 142 g"), prix: 4.78 },

  // Viandes et poissons, au kilo
  poulet: { nom: "Poitrines de poulet", rayon: VP, unite: "g", prix: 13.99 },
  pilon: { nom: "Pilons de poulet", rayon: VP, unite: "g", prix: 5.77 },
  hautCuisse: { nom: "Hauts de cuisse de poulet désossés", rayon: VP, unite: "g", prix: 14.77 },
  pouletEntier: { nom: "Poulet entier", rayon: VP, unite: "g", prix: 9.85 },
  boeufHache: { nom: "Bœuf haché", rayon: VP, unite: "g", prix: 16.36 },
  surlonge: { nom: "Bœuf, haut de surlonge", rayon: VP, unite: "g", prix: 23.02 },
  boeufRagout: { nom: "Cubes de bœuf à ragoût", rayon: VP, unite: "g", prix: 22.31 },
  dindeHachee: { nom: "Dinde hachée", rayon: VP, unite: "g", prix: 15.0, estime: true },
  saumon: { nom: "Filets de saumon", rayon: VP, unite: "g", prix: 24.39 },
  poissonBlanc: { nom: "Filets de tilapia ou d'aiglefin", rayon: VP, unite: "g", prix: 17.0, estime: true },
  merguez: { nom: "Merguez", rayon: VP, unite: "g", prix: 17.0, estime: true },
  dinde: { nom: "Dinde fumée en tranches", rayon: VP, unite: "u", piece: ["tranche", "tranches"], format: sac(8, "paquet de 175 g", "paquets de 175 g"), prix: 4.49, estime: true },
  tofu: { nom: "Tofu ferme", rayon: VP, unite: "g", format: sac(350, "bloc de 350 g", "blocs de 350 g"), prix: 2.78, garde: true },

  // Produits laitiers et œufs
  lait: { nom: "Lait", rayon: PL, unite: "ml", format: sac(1000, "carton de 1 L", "cartons de 1 L"), prix: 2.87 },
  creme: { nom: "Crème à cuisson 15 %", rayon: PL, unite: "ml", format: sac(473, "carton de 473 ml", "cartons de 473 ml"), prix: 3.29, estime: true },
  yogourt: { nom: "Yogourt nature", rayon: PL, unite: "ml", format: sac(500, "pot de 500 g", "pots de 500 g"), prix: 4.01 },
  beurre: { nom: "Beurre", rayon: PL, unite: "ml", format: sac(480, "livre", "livres"), prix: 5.49, garde: true },
  fromage: { nom: "Fromage en bloc (cheddar ou mozzarella)", rayon: PL, unite: "g", format: sac(500, "bloc de 500 g", "blocs de 500 g"), prix: 6.67, garde: true },
  parmesan: { nom: "Parmesan râpé", rayon: PL, unite: "g", format: sac(250, "contenant de 250 g", "contenants de 250 g"), prix: 6.49, estime: true, garde: true },
  feta: { nom: "Feta", rayon: PL, unite: "g", format: sac(200, "paquet de 200 g", "paquets de 200 g"), prix: 5.49, estime: true, garde: true },
  ricotta: { nom: "Ricotta", rayon: PL, unite: "g", format: sac(475, "contenant de 475 g", "contenants de 475 g"), prix: 5.49, estime: true },
  houmous: { nom: "Houmous", rayon: PL, unite: "g", format: sac(227, "contenant de 227 g", "contenants de 227 g"), prix: 4.0 },
  tortellini: { nom: "Tortellinis au fromage", rayon: PL, unite: "g", format: sac(350, "paquet de 350 g", "paquets de 350 g"), prix: 5.49, estime: true },
  oeuf: { nom: "Œufs", rayon: PL, unite: "u", format: sac(12, "douzaine", "douzaines"), prix: 4.06, garde: true, entier: true },

  // Boulangerie
  tortilla: { nom: "Tortillas moyennes", rayon: BO, unite: "u", format: sac(10, "paquet de 10", "paquets de 10"), prix: 3.99, estime: true },
  painBurger: { nom: "Pains à burger", rayon: BO, unite: "u", format: sac(8, "paquet de 8", "paquets de 8"), prix: 3.49, estime: true },
  painTranche: { nom: "Pain tranché", rayon: BO, unite: "u", piece: ["tranche", "tranches"], format: sac(20, "pain de 675 g", "pains de 675 g"), prix: 3.97 },
  pita: { nom: "Pains pita", rayon: BO, unite: "u", format: sac(6, "paquet de 6", "paquets de 6"), prix: 4.16 },
  naan: { nom: "Pains naan", rayon: BO, unite: "u", format: sac(4, "paquet de 4", "paquets de 4"), prix: 4.49, estime: true },
  baguette: { nom: "Baguettes", rayon: BO, unite: "u", format: sac(1, ""), prix: 2.49, estime: true },

  // Pâtes, riz et conserves
  riz: { nom: "Riz basmati ou à grain long", rayon: PR, unite: "g", format: sac(2000, "sac de 2 kg", "sacs de 2 kg"), prix: 10.67, garde: true },
  spaghetti: pates("Spaghettis"),
  penne: pates("Pennes"),
  macaroni: pates("Macaronis"),
  nouille: { nom: "Nouilles chinoises sèches", rayon: PR, unite: "g", format: sac(340, "paquet de 340 g", "paquets de 340 g"), prix: 2.99, estime: true, garde: true },
  gnocchi: { nom: "Gnocchis", rayon: PR, unite: "g", format: sac(500, "paquet de 500 g", "paquets de 500 g"), prix: 3.49, estime: true, garde: true },
  semoule: { nom: "Semoule de couscous moyenne", rayon: PR, unite: "g", format: sac(500, "boîte de 500 g", "boîtes de 500 g"), prix: 3.49, estime: true, garde: true },
  tomateBoite: { nom: "Tomates en dés", rayon: PR, unite: "u", piece: ["boîte de 796 ml", "boîtes de 796 ml"], format: sac(1, "boîte de 796 ml", "boîtes de 796 ml"), prix: 2.14, garde: true },
  pateTomate: { nom: "Pâte de tomate", rayon: PR, unite: "ml", format: sac(156, "boîte de 156 ml", "boîtes de 156 ml"), prix: 1.29, estime: true },
  poisChiche: { nom: "Pois chiches", rayon: PR, unite: "u", piece: ["boîte de 540 ml", "boîtes de 540 ml"], format: sac(1, "boîte de 540 ml", "boîtes de 540 ml"), prix: 1.76, garde: true },
  mais: { nom: "Maïs en grains", rayon: PR, unite: "u", piece: ["boîte de 341 ml", "boîtes de 341 ml"], format: sac(1, "boîte de 341 ml", "boîtes de 341 ml"), prix: 1.62, garde: true },
  laitCoco: { nom: "Lait de coco", rayon: PR, unite: "u", piece: ["boîte de 400 ml", "boîtes de 400 ml"], format: sac(1, "boîte de 400 ml", "boîtes de 400 ml"), prix: 2.49, estime: true, garde: true },
  lasagne: pates("Pâtes à lasagne"),
  orzo: pates("Orzo"),
  nouilleRiz: { nom: "Nouilles de riz", rayon: PR, unite: "g", format: sac(400, "paquet de 400 g", "paquets de 400 g"), prix: 2.99, estime: true, garde: true },
  rizArborio: { nom: "Riz arborio", rayon: PR, unite: "g", format: sac(750, "sac de 750 g", "sacs de 750 g"), prix: 4.49, estime: true, garde: true },
  lentille: { nom: "Lentilles vertes sèches", rayon: PR, unite: "g", format: sac(900, "sac de 900 g", "sacs de 900 g"), prix: 3.53, garde: true },
  lentilleRouge: { nom: "Lentilles rouges sèches", rayon: PR, unite: "g", format: sac(900, "sac de 900 g", "sacs de 900 g"), prix: 3.53, garde: true },
  haricotRouge: boite("Haricots rouges", "540 ml", 1.76),
  haricotNoir: boite("Haricots noirs", "540 ml", 1.76),
  haricotBlanc: boite("Haricots blancs", "540 ml", 1.76),
  maisCreme: boite("Maïs en crème", "341 ml", 1.62),
  thon: boite("Thon en conserve", "170 g", 1.57),
  saumonBoite: boite("Saumon en conserve", "213 g", 5.6),
  sauceTomate: { nom: "Sauce tomate pour pâtes", rayon: PR, unite: "ml", format: sac(650, "pot de 650 ml", "pots de 650 ml"), prix: 4.34, garde: true },
  arachide: { nom: "Arachides", rayon: PR, unite: "g", format: sac(450, "contenant de 450 g", "contenants de 450 g"), prix: 4.46, garde: true },
  nachos: { nom: "Croustilles de maïs", rayon: PR, unite: "g", format: sac(300, "sac de 300 g", "sacs de 300 g"), prix: 4.29, estime: true },
  bouillonLegumes: { nom: "Bouillon de légumes en cubes", rayon: PR, unite: "u", piece: ["cube", "cubes"], format: sac(8, "boîte de 8 cubes", "boîtes de 8 cubes"), prix: 2.49, estime: true, garde: true },
  olive: { nom: "Olives vertes dénoyautées", rayon: PR, unite: "g", format: sac(200, "pot de 375 ml", "pots de 375 ml"), prix: 3.99, estime: true, garde: true },
  bouillon: { nom: "Bouillon de poulet en cubes", rayon: PR, unite: "u", piece: ["cube", "cubes"], format: sac(8, "boîte de 8 cubes", "boîtes de 8 cubes"), prix: 2.49, estime: true, garde: true },
  panko: { nom: "Chapelure panko", rayon: PR, unite: "g", format: sac(227, "boîte de 227 g", "boîtes de 227 g"), prix: 3.29, estime: true, garde: true },
  farine: { nom: "Farine", rayon: PR, unite: "ml", format: sac(4200, "sac de 2,5 kg", "sacs de 2,5 kg"), prix: 4.94, garde: true, placard: true },
  fecule: { nom: "Fécule de maïs", rayon: PR, unite: "ml", format: sac(850, "boîte de 454 g", "boîtes de 454 g"), prix: 2.99, estime: true, garde: true },
  sucre: { nom: "Sucre", rayon: PR, unite: "ml", format: sac(2300, "sac de 2 kg", "sacs de 2 kg"), prix: 2.4, garde: true, placard: true },

  // Sauces et condiments
  huile: { nom: "Huile de canola", rayon: SC, unite: "ml", format: sac(3000, "bouteille de 3 L", "bouteilles de 3 L"), prix: 9.36, garde: true, placard: true },
  huileOlive: { nom: "Huile d'olive", rayon: SC, unite: "ml", format: sac(1000, "bouteille de 1 L", "bouteilles de 1 L"), prix: 11.65, garde: true, placard: true },
  huileSesame: { nom: "Huile de sésame", rayon: SC, unite: "ml", format: sac(185, "petite bouteille", "petites bouteilles"), prix: 4.49, estime: true, garde: true },
  soya: { nom: "Sauce soya", rayon: SC, unite: "ml", format: sac(450, "bouteille de 450 ml", "bouteilles de 450 ml"), prix: 3.49, estime: true, garde: true },
  miel: { nom: "Miel", rayon: SC, unite: "ml", format: sac(355, "pot de 500 g", "pots de 500 g"), prix: 7.49, estime: true, garde: true },
  vinaigre: { nom: "Vinaigre de riz ou blanc", rayon: SC, unite: "ml", format: sac(355, "bouteille de 355 ml", "bouteilles de 355 ml"), prix: 2.99, estime: true, garde: true, placard: true },
  mayonnaise: { nom: "Mayonnaise", rayon: SC, unite: "ml", format: sac(890, "pot de 890 ml", "pots de 890 ml"), prix: 6.56, garde: true },
  moutarde: { nom: "Moutarde de Dijon", rayon: SC, unite: "ml", format: sac(250, "pot de 250 ml", "pots de 250 ml"), prix: 3.49, estime: true, garde: true, placard: true },
  beurreArachide: { nom: "Beurre d'arachide", rayon: SC, unite: "ml", format: sac(950, "pot de 1 kg", "pots de 1 kg"), prix: 5.64, garde: true },
  ketchup: { nom: "Ketchup", rayon: SC, unite: "ml", format: sac(1000, "bouteille de 1 L", "bouteilles de 1 L"), prix: 5.1, garde: true, placard: true },
  salsa: { nom: "Salsa", rayon: SC, unite: "ml", format: sac(418, "pot de 418 ml", "pots de 418 ml"), prix: 4.69, garde: true },
  pesto: { nom: "Pesto au basilic", rayon: SC, unite: "ml", format: sac(270, "pot de 270 ml", "pots de 270 ml"), prix: 4.99, estime: true },
  chiliSucre: { nom: "Sauce chili sucrée", rayon: SC, unite: "ml", format: sac(350, "bouteille de 350 ml", "bouteilles de 350 ml"), prix: 3.99, estime: true, garde: true },
  sriracha: { nom: "Sauce sriracha", rayon: SC, unite: "ml", format: sac(435, "bouteille de 435 ml", "bouteilles de 435 ml"), prix: 4.99, estime: true, garde: true },
  cesar: { nom: "Vinaigrette césar", rayon: SC, unite: "ml", format: sac(475, "bouteille de 475 ml", "bouteilles de 475 ml"), prix: 3.29, garde: true },

  // Épices
  selPoivre: epice("Sel et poivre", true),
  paprika: epice("Paprika", true),
  ailPoudre: epice("Ail en poudre", true),
  herbes: epice("Herbes italiennes", true),
  cumin: epice("Cumin moulu"),
  chili: epice("Poudre de chili"),
  cari: epice("Poudre de cari"),
  garamMasala: epice("Garam masala"),
  rasElHanout: epice("Ras el hanout"),
  sesame: { ...epice("Graines de sésame"), format: sac(160, "sachet de 100 g", "sachets de 100 g"), prix: 2.99 },

  // Surgelés
  legumes: { nom: "Légumes mélangés surgelés", rayon: SU, unite: "g", format: sac(750, "sac de 750 g", "sacs de 750 g"), prix: 4.64, garde: true },
  haricotVert: { nom: "Haricots verts surgelés", rayon: SU, unite: "g", format: sac(750, "sac de 750 g", "sacs de 750 g"), prix: 5.0, garde: true },
  petitPois: { nom: "Petits pois surgelés", rayon: SU, unite: "g", format: sac(750, "sac de 750 g", "sacs de 750 g"), prix: 4.06, garde: true },
  epinardSurgele: { nom: "Épinards surgelés", rayon: SU, unite: "g", format: sac(300, "paquet de 300 g", "paquets de 300 g"), prix: 2.42, garde: true },
  frites: { nom: "Frites surgelées", rayon: SU, unite: "g", format: sac(750, "sac de 750 g", "sacs de 750 g"), prix: 3.33, garde: true },
  croute: { nom: "Croûtes à tarte surgelées, à l'huile végétale", rayon: SU, unite: "u", format: sac(2, "paquet de 2", "paquets de 2"), prix: 4.49, estime: true, garde: true, entier: true },
  brick: { nom: "Feuilles de brick", rayon: SU, unite: "u", format: sac(10, "paquet de 10", "paquets de 10"), prix: 4.49, estime: true, garde: true, entier: true },
} satisfies Record<string, Ingredient>;

export type IdIngredient = keyof typeof INGREDIENTS;

const faits = new Map<string, Ingredient>();
/** L'ingrédient dans la langue et la monnaie choisies. */
export function ingredient(id: IdIngredient): Ingredient {
  const cle = `${langue()} ${monnaie()} ${id}`, fait = faits.get(cle);
  if (fait) return fait;
  const base: Ingredient = INGREDIENTS[id], en = langue() === "en" ? INGREDIENTS_EN[id] : null, france = PRIX_FRANCE[id];
  const i: Ingredient = { ...base };
  if (en) Object.assign(i, { nom: en.nom, un: en.un ?? en.nom, piece: en.piece, format: base.format && { contenu: base.format.contenu, nom: en.format?.[0] ?? "", pluriel: en.format?.[1] } });
  if (monnaie() === "EUR") Object.assign(i, typeof france === "number" ? { prix: france, estime: false } : france);
  faits.set(cle, i);
  return i;
}
