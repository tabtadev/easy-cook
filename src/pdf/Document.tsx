import { Document, G, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { dessiner } from "../assiette/couches";
import { nomRayon, RAYONS } from "../donnees/ingredients";
import { plat, type Recette } from "../donnees/recettes";
import { locale, monnaie, t } from "../langue";
import { totalCaisse, type Article } from "../logique/epicerie";
import { dateLongue, argent, duree, etape, liste, majuscule, nomLigne, phrase, precision, quantite } from "../logique/format";

const BLEU = "#1F36C7", ENCRE = "#141C4B", GRIS = "#55608A", TRAIT = "#CBD2E4";
const s = StyleSheet.create({
  page: { fontFamily: "Sofia", fontSize: 10.5, color: ENCRE, paddingTop: 40, paddingBottom: 46, paddingHorizontal: 44, lineHeight: 1.35 },
  bande: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  plaque: { backgroundColor: BLEU, borderRadius: 5, padding: 2.5 },
  plaqueDedans: { borderWidth: 1, borderColor: "#FFFFFF", borderRadius: 3.5, paddingTop: 4, paddingBottom: 2, paddingHorizontal: 9 },
  plaqueTexte: { color: "#FFFFFF", fontFamily: "SofiaC", fontWeight: 800, fontSize: 15, lineHeight: 1.1 },
  titre: { fontFamily: "SofiaC", fontWeight: 800, fontSize: 31, lineHeight: 1.02 },
  sous: { fontFamily: "SofiaC", fontWeight: 800, fontSize: 15, lineHeight: 1.1, marginBottom: 6 },
  gris: { color: GRIS },
  gras: { fontWeight: 700 },
  pied: { position: "absolute", left: 44, right: 44, fontSize: 8, color: GRIS, flexDirection: "row", justifyContent: "space-between" },
});

/** Lettre au Canada, A4 en France : la page doit sortir de l'imprimante sans être réduite. */
const format = () => (monnaie() === "EUR" ? { size: "A4" as const, pied: 810 } : { size: "LETTER" as const, pied: 760 });

const Tete = ({ droite }: { droite: string }) => (
  <View style={s.bande}><View style={s.plaque}><View style={s.plaqueDedans}><Text style={s.plaqueTexte}>Popote</Text></View></View><Text style={s.gris}>{droite}</Text></View>
);

function Dessin({ r, taille }: { r: Recette; taille: number }) {
  const { vaisselle, plat, transform } = dessiner(r.id, r.support, r.couches);
  const trace = (f: (typeof plat)[number], i: number) => <Path key={i} d={f.d} fill={f.f ?? "none"} stroke={f.s ?? "none"} strokeWidth={f.w ?? 0} opacity={f.o ?? 1} strokeLinecap="round" />;
  return <Svg viewBox="0 0 400 400" style={{ width: taille, height: taille }}>{vaisselle.map(trace)}<G transform={transform}>{plat.map(trace)}</G></Svg>;
}

function Rayon({ nom, l }: { nom: string; l: Article[] }) {
  const ligne = (a: Article) => (
    <View key={a.id} wrap={false} style={{ flexDirection: "row", alignItems: "flex-start", paddingVertical: 3.2, borderBottomWidth: 0.6, borderColor: TRAIT }}>
      <View style={{ width: 10, height: 10, borderWidth: 1, borderColor: ENCRE, borderRadius: 2, marginRight: 7, marginTop: 1.5 }} />
      <View style={{ flex: 1, paddingRight: 6 }}><Text style={s.gras}>{a.nom}</Text><Text style={[s.gris, { fontSize: 9 }]}>{a.libelle}</Text></View>
      <Text style={{ fontSize: 9.5 }}>{a.estime ? t("env. ", "est. ") : ""}{argent(a.prix, true)}</Text>
    </View>
  );
  return <View style={{ marginBottom: 13 }}><View wrap={false}><Text style={[s.sous, { color: BLEU }]}>{nom}</Text>{ligne(l[0])}</View>{l.slice(1).map(ligne)}</View>;
}

function PageListe({ articles, plats, portions, debut }: { articles: Article[]; plats: Recette[]; portions: number; debut: string }) {
  const achats = articles.filter((a) => a.lieu === "acheter"), maison = articles.filter((a) => a.lieu === "maison"), options = articles.filter((a) => a.lieu === "facultatif");
  const rayons = RAYONS.map((r) => ({ nom: nomRayon(r), l: achats.filter((a) => a.rayon === r) })).filter((r) => r.l.length);
  // deux colonnes de hauteur proche, sans changer l'ordre des rayons
  const poids = rayons.map((r) => r.l.length + 1.4), moitie = poids.reduce((a, b) => a + b, 0) / 2;
  let cumul = 0;
  const gauche = rayons.filter((_, i) => { const avant = cumul; cumul += poids[i]; return avant + poids[i] / 2 <= moitie || i === 0; }), droite = rayons.filter((r) => !gauche.includes(r));
  const colonne = (l: typeof rayons) => <View style={{ flex: 1 }}>{l.map((r) => <Rayon key={r.nom} {...r} />)}</View>;
  return (
    <Page size={format().size} style={s.page}>
      <Tete droite={t(`Semaine du ${dateLongue(debut)}`, `Week of ${dateLongue(debut)}`)} />
      <Text style={s.titre}>{t("Liste d'épicerie", "Grocery list")}</Text>
      <Text style={{ marginTop: 5, marginBottom: 16 }}>{majuscule(liste(plats.map((r) => r.court)))}{t(`. ${portions} portions de chaque plat. Environ `, `. ${portions} servings of each dish. About `)}<Text style={s.gras}>{argent(totalCaisse(articles))}</Text>{t(" à la caisse.", " at the checkout.")}</Text>
      <View style={{ flexDirection: "row", gap: 26 }}>{colonne(gauche)}{colonne(droite)}</View>
      {maison.length > 0 && <View wrap={false} style={{ marginTop: 4 }}><Text style={s.sous}>{t("À vérifier avant de partir", "Check before you go")}</Text><Text>{phrase(maison.map((a) => a.nom))}</Text></View>}
      {options.length > 0 && <View wrap={false} style={{ marginTop: 9 }}><Text style={s.sous}>{t("Facultatif", "Optional")}</Text><Text>{phrase(options.map((a) => `${a.nom} (${a.libelle})`))}</Text></View>}
      <View style={[s.pied, { top: format().pied }]} fixed><Text>{monnaie() === "EUR"
        ? t("Prix approximatifs en France, fin 2026 : RNM, Insee, Open Prices. « env. » : estimation.", "Approximate prices in France, late 2026: RNM, Insee, Open Prices. “est.”: estimate.")
        : t("Prix moyens au Québec, Statistique Canada, octobre 2026. « env. » : estimation.", "Average Quebec prices, Statistics Canada, October 2026. “est.”: estimate.")}</Text><Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} /></View>
    </Page>
  );
}

function PageRecette({ r, portions }: { r: Recette; portions: number }) {
  return (
    <Page size={format().size} style={[s.page, { fontSize: 11.5 }]}>
      <Tete droite={t(`${portions} portions`, `${portions} servings`)} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 20, marginBottom: 18 }}>
        <View style={{ flex: 1 }}>
          <Text style={s.titre}>{r.nom}</Text>
          <Text style={{ marginTop: 6, fontSize: 12 }}>{r.accroche}</Text>
          <Text style={[s.gris, { marginTop: 8 }]}>{t(`${duree(r.temps)} au total, dont ${duree(r.actif)} de travail`, `${duree(r.temps)} in total, ${duree(r.actif)} of work`)}</Text>
        </View>
        <Dessin r={r} taille={132} />
      </View>
      <View style={{ flexDirection: "row", gap: 24 }}>
        <View style={{ width: 198 }}>
          <Text style={[s.sous, { color: BLEU }]}>{t("Ingrédients", "Ingredients")}</Text>
          {r.ingredients.map((l) => (
            <View key={l.id} style={{ flexDirection: "row", paddingVertical: 2.6, borderBottomWidth: 0.6, borderColor: TRAIT }}>
              <Text style={[s.gras, { width: 72, paddingRight: 4 }]}>{quantite(l, portions)}</Text>
              <Text style={{ flex: 1 }}>{nomLigne(l, portions)}{(l.note || l.option) && <Text style={[s.gris, { fontSize: 9 }]}>{`, ${precision(l, portions)}`}</Text>}</Text>
            </View>))}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[s.sous, { color: BLEU }]}>{t("Étapes", "Steps")}</Text>
          {r.etapes.map((x, i) => (
            <View key={i} wrap={false} style={{ flexDirection: "row", marginBottom: 7.5 }}>
              <Text style={{ fontFamily: "SofiaC", fontWeight: 800, fontSize: 15, lineHeight: 1, width: 20, color: BLEU }}>{i + 1}</Text>
              <Text style={{ flex: 1 }}>{etape(x.texte, portions)}{x.minutes && !/minute/.test(x.texte) ? <Text style={[s.gras, { color: BLEU }]}>{t(` Environ ${duree(x.minutes)}.`, ` About ${duree(x.minutes)}.`)}</Text> : null}</Text>
            </View>))}
          <View style={{ marginTop: 6, paddingTop: 9, borderTopWidth: 1.2, borderColor: BLEU }}>
            <Text style={{ marginBottom: 4 }}><Text style={s.gras}>{t("Le truc. ", "The trick. ")}</Text>{r.astuce}</Text>
            <Text><Text style={s.gras}>{t("Les restes. ", "Leftovers. ")}</Text>{r.conserver}{r.congele ? t(" Se congèle bien, 2 à 3 mois.", " Freezes well, 2 to 3 months.") : ""}</Text>
          </View>
        </View>
      </View>
    </Page>
  );
}

export interface Contenu { articles: Article[] | null; recettes: string[]; plats: string[]; portions: number; debut: string }
export function Livret({ articles, recettes, plats, portions, debut }: Contenu) {
  const trouver = (ids: string[]) => ids.map(plat);
  return (
    <Document title={articles ? t("Liste d'épicerie", "Grocery list") : t("Recettes", "Recipes")} author="Popote" language={locale()}>
      {articles && <PageListe articles={articles} plats={trouver(plats)} portions={portions} debut={debut} />}
      {trouver(recettes).map((r) => <PageRecette key={r.id} r={r} portions={portions} />)}
    </Document>
  );
}
