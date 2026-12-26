import { useState } from "react";
import { Assiette } from "../assiette/Assiette";
import { ingredient } from "../donnees/ingredients";
import { nomBase, plat, type Recette } from "../donnees/recettes";
import { t } from "../langue";
import { coutRecette, faireListe, prixUnitaire, totalCaisse } from "../logique/epicerie";
import { aller } from "../logique/adresse";
import { agir, isoLocal, MAX_PLATS, MIN_PLATS, lireEtat, useEtat } from "../logique/etat";
import { dateLongue, argent, duree, liste, majuscule, minuscule } from "../logique/format";
import { listeDe, listes } from "../logique/listes";
import { raisons } from "../logique/planifier";
import { avis, copier, Fenetre, Icone, MenuPdf, Pas } from "./Composants";
import { Catalogue, pigerDans } from "./Recettes";

const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);

function Plat({ r, place, choisir }: { r: Recette; place: number; choisir: () => void }) {
  const { semaine: s, portions } = useEtat(), garde = s.gardes.includes(r.id), cuisine = s.cuisines.includes(r.id);
  const changer = () => avis(t(`Remplacé : ${r.court}`, `Replaced: ${r.court}`), agir({ type: "changer", place }));
  return (
    <article className="plat" data-cuisine={(s.validee && cuisine) || undefined}>
      <a href={`#/recette/${r.id}`} className="plat-lien">
        <Assiette key={r.id} recette={r} className="assiette tourne" />
        <h2>{r.nom}</h2>
      </a>
      {s.plats.length > MIN_PLATS && <button type="button" className="rond retirer" aria-label={t(`Retirer ${r.nom}`, `Remove ${r.nom}`)} title={t("Retirer ce plat", "Remove this dish")} onClick={() => avis(t(`Retiré : ${r.court}`, `Removed: ${r.court}`), agir({ type: "retirer", id: r.id }))}><Icone nom="fermer" /></button>}
      <p className="accroche">{r.accroche}</p>
      <p className="faits"><span>{duree(r.temps)}</span><span>{argent(coutRecette(r, portions))}</span><span>{nomBase(r.base)}</span></p>
      {s.validee ? (
        <div className="plat-actions">
          <a className="bouton second" href={`#/cuisiner/${r.id}`}>{t("Cuisiner", "Cook")}</a>
          <button type="button" className="bouton discret" aria-pressed={cuisine} onClick={() => agir({ type: "cuisine", id: r.id })}><Icone nom="coche" />{cuisine ? t("C'est fait", "Done") : t("Marquer fait", "Mark done")}</button>
          {!cuisine && <button type="button" className="bouton discret" onClick={changer}>{t("Changer", "Swap")}</button>}
        </div>
      ) : (
        <div className="plat-actions">
          <button type="button" className="bouton second" onClick={changer}><Icone nom="changer" />{t("Changer", "Swap")}</button>
          <button type="button" className="bouton discret" onClick={choisir}>{t("Choisir", "Choose")}</button>
          <button type="button" className="bouton discret" aria-pressed={garde} onClick={() => agir({ type: "garder", id: r.id })}><Icone nom="epingle" plein={garde} />{garde ? t("Gardé", "Kept") : t("Garder", "Keep")}</button>
        </div>
      )}
    </article>
  );
}

export function Semaine() {
  const e = useEtat(), s = e.semaine, [place, setPlace] = useState<number | null>(null), plats = s.plats.map(plat);
  const articles = faireListe(s.plats, e.portions, s.choix, e.stock), caisse = totalCaisse(articles), utilise = plats.reduce((somme, r) => somme + coutRecette(r, e.portions), 0);
  // ce qu'on achète en plus et qui se garde : du plus cher au moins cher
  const restes = articles.filter((a) => a.lieu === "acheter" && ingredient(a.id).garde).map((a) => ({ nom: minuscule(a.nom.replace(/ \(.*/, "")), v: Math.max(0, a.prix - Math.max(0, a.besoin - a.reste) * prixUnitaire(a.id)) })).sort((a, b) => b.v - a.v);
  const plusTard = restes.reduce((somme, x) => somme + x.v, 0), gardes = liste(restes.slice(0, 3).map((x) => x.nom)), chacune = argent(utilise / (plats.length * e.portions), true);
  const [an, m, j] = s.debut.split("-").map(Number), finie = s.validee && isoLocal(new Date()) >= isoLocal(new Date(an, m - 1, j + 6)), pourquoi = raisons(s.plats), pige = listeDe(e.liste, e.favoris);
  const nombre = (n: number) => {
    const annuler = agir({ type: "nombre", n }), apres = lireEtat().semaine.plats, parti = plats.find((r) => !apres.includes(r.id)), venu = apres.find((id) => !s.plats.includes(id));
    if (parti) avis(t(`Retiré : ${parti.court}`, `Removed: ${parti.court}`), annuler);
    else if (venu) avis(t(`Ajouté : ${plat(venu).court}`, `Added: ${plat(venu).court}`), annuler);
  };
  const suivante = () => { avis(t("Nouvelle semaine proposée", "New week suggested"), agir({ type: "nouvelleSemaine" })); window.scrollTo(0, 0); };
  const lien = () => copier(`${location.origin}${location.pathname}#/partage?p=${s.plats.join(",")}&n=${e.portions}`, t("Lien copié", "Link copied"));
  return (
    <main className="semaine">
      <header className="tete">
        <p className="date">{t("Semaine du", "Week of")} {dateLongue(s.debut)}</p>
        <h1>{majuscule(liste(plats.map((r) => r.court)))}</h1>
        {finie && <p className="note-bande">{t("Cette semaine est finie.", "This week is over.")} <button type="button" className="lien" onClick={() => suivante()}>{t("Préparer la suivante", "Plan the next one")}</button></p>}
        <div className="reglages">
            <Pas valeur={plats.length} min={MIN_PLATS} max={MAX_PLATS} nom={t("plat,plats", "dish,dishes").split(",") as [string, string]} onChange={nombre} />
            <Pas valeur={e.portions} min={2} max={8} pas={2} nom={t("portion,portions", "serving,servings").split(",") as [string, string]} onChange={(n) => agir({ type: "portions", n })} />
            <label className="choix-liste"><span>{t("Au hasard dans", "Random from")}</span>
              <select value={pige.id} onChange={(ev) => pigerDans(ev.target.value)}>{listes(e.favoris).map((x) => <option key={x.id} value={x.id} disabled={!x.plats.length}>{x.nom} ({x.plats.length})</option>)}</select>
              <Icone nom="bas" />
            </label>
            <button type="button" className="bouton second" onClick={() => avis(t("Nouveaux plats", "New dishes"), agir({ type: "toutChanger" }))}><Icone nom="changer" />{s.gardes.length && s.gardes.length < plats.length ? t("Changer les autres", "Swap the others") : t("Tout changer", "Swap all")}</button>
            <a className="bouton second" href="#/choisir"><Icone nom="main" />{t("Choisir moi-même", "Pick them myself")}</a>
        </div>
        {pige.plats.length < plats.length && !s.validee && <p className="petit-texte">{t(`${pige.nom} ne compte que ${pige.plats.length} ${pige.plats.length > 1 ? "plats" : "plat"} : la liste Défaut complète ta semaine.`, `${pige.nom} only has ${pige.plats.length} ${pige.plats.length === 1 ? "dish" : "dishes"}: the Default list fills up your week.`)}</p>}
      </header>

      <div className="table" data-n={plats.length}>{plats.map((r, i) => <Plat key={i} r={r} place={i} choisir={() => setPlace(i)} />)}</div>

      <section className="addition" aria-label={t("Prix estimé", "Estimated price")}>
        <div>
          <p className="total">{t("Environ", "About")} <strong>{argent(caisse)}</strong> {t("à la caisse", "at the checkout")}</p>
          <p>{t(`${plats.length * e.portions} portions, soit ${chacune} chacune en comptant seulement ce que tu utilises.`, `${plats.length * e.portions} servings, or ${chacune} each if you count only what you use.`)}{plusTard > 5 && t(` Dans ce total, environ ${argent(plusTard)} de produits qui se gardent resteront pour les semaines suivantes : ${gardes}.`, ` About ${argent(plusTard)} of that total is long-lasting food left for the following weeks: ${gardes}.`)}</p>
        </div>
        <div className="actions">
          {s.validee ? <a className="bouton" href="#/epicerie"><Icone nom="liste" />{t("Voir la liste d'épicerie", "See the grocery list")}</a> : <button type="button" className="bouton" onClick={() => { agir({ type: "valider" }); aller("#/epicerie"); }}>{t("On prend ça", "Go with these")}</button>}
          <MenuPdf plats={s.plats} />
          {!local && <button type="button" className="bouton discret" onClick={lien}><Icone nom="partager" />{t("Copier le lien", "Copy link")}</button>}
          {s.validee && <button type="button" className="bouton discret" onClick={() => suivante()}>{t("Semaine suivante", "Next week")}</button>}
        </div>
      </section>

      {pourquoi.length > 0 && !s.validee && <section className="pourquoi"><h2>{t("Pourquoi ces plats ensemble", "Why these dishes together")}</h2><ul>{pourquoi.map((x) => <li key={x}>{majuscule(x)}</li>)}</ul></section>}
      {e.historique.length > 0 && <section className="historique"><h2>{t("Les semaines passées", "Past weeks")}</h2><ul>{e.historique.slice(0, 6).map((h) => <li key={h.debut}><span>{dateLongue(h.debut)}</span>{majuscule(liste(h.plats.map((id) => plat(id).court)))}</li>)}</ul></section>}

      {place != null && <Fenetre titre={t(`À la place de ${plats[place].court}`, `Instead of ${plats[place].court}`)} fermer={() => setPlace(null)}><Catalogue prendre={(id) => { agir({ type: "choisir", place, id }); setPlace(null); }} /></Fenetre>}
    </main>
  );
}
