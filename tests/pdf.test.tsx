import { writeFileSync } from "node:fs";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import { afterEach, beforeAll, expect, test } from "vitest";
import { RECETTES } from "../src/donnees/recettes";
import { regler, type Langue, type Monnaie } from "../src/langue";
import { faireListe } from "../src/logique/epicerie";
import { Livret } from "../src/pdf/Document";
import { POLICES } from "../src/pdf/polices";

beforeAll(() => POLICES.forEach(([family, fontWeight, fichier]) => Font.register({ family, fontWeight, src: `public/polices/${fichier}` })));
afterEach(() => regler({ langue: "fr", monnaie: "CAD" }));
const pages = (b: Buffer) => b.toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 0;
const sortie = (nom: string, b: Buffer) => { if (process.env.SORTIE) writeFileSync(`${process.env.SORTIE}/${nom}.pdf`, b); };

test.each<[number, Langue, Monnaie]>([[2, "fr", "CAD"], [4, "fr", "CAD"], [8, "fr", "CAD"], [4, "en", "CAD"], [8, "en", "CAD"], [8, "fr", "EUR"], [8, "en", "EUR"]])("chaque recette tient sur une page : %i portions, %s, %s", async (portions, langue, monnaie) => {
  regler({ langue, monnaie });
  const b = await renderToBuffer(<Livret articles={null} recettes={RECETTES.map((r) => r.id)} plats={[]} portions={portions} debut="2027-01-04" />);
  sortie(`recettes-${portions}-${langue}-${monnaie}`, b);
  expect(pages(b)).toBe(RECETTES.length);
}, 60_000);

test.each<[Langue, Monnaie]>([["fr", "CAD"], ["en", "EUR"]])("la liste d'une semaine de trois plats tient sur une page : %s, %s", async (langue, monnaie) => {
  regler({ langue, monnaie });
  const plats = ["fajitas", "bolognaise", "tchektchouka"];
  const b = await renderToBuffer(<Livret articles={faireListe(plats, 4)} recettes={plats} plats={plats} portions={4} debut="2027-01-04" />);
  sortie(`semaine-${langue}-${monnaie}`, b);
  expect(pages(b)).toBe(4);
}, 60_000);
