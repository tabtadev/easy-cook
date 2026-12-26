import { writeFileSync } from "node:fs";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import { beforeAll, expect, test } from "vitest";
import { RECETTES } from "../src/donnees/recettes";
import { faireListe } from "../src/logique/epicerie";
import { Livret } from "../src/pdf/Document";
import { POLICES } from "../src/pdf/polices";

beforeAll(() => POLICES.forEach(([family, fontWeight, fichier]) => Font.register({ family, fontWeight, src: `public/polices/${fichier}` })));
const pages = (b: Buffer) => b.toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 0;
const sortie = (nom: string, b: Buffer) => { if (process.env.SORTIE) writeFileSync(`${process.env.SORTIE}/${nom}.pdf`, b); };

test.each([2, 4, 8])("chaque recette tient sur une page pour %i portions", async (portions) => {
  const b = await renderToBuffer(<Livret articles={null} recettes={RECETTES.map((r) => r.id)} plats={[]} portions={portions} debut="2027-01-04" />);
  sortie(`recettes-${portions}`, b);
  expect(pages(b)).toBe(RECETTES.length);
}, 60_000);

test("la liste d'une semaine de trois plats tient sur une page", async () => {
  const plats = ["fajitas", "bolognaise", "tchektchouka"];
  const b = await renderToBuffer(<Livret articles={faireListe(plats, 4)} recettes={plats} plats={plats} portions={4} debut="2027-01-04" />);
  sortie("semaine", b);
  expect(pages(b)).toBe(4);
}, 60_000);
