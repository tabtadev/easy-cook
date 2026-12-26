import { useState } from "react";
import { Assiette } from "../assiette/Assiette";
import { parId, plat, RECETTES } from "../donnees/recettes";
import { t } from "../langue";
import { coutRecette } from "../logique/epicerie";
import { agir, MAX_PLATS, MIN_PLATS, useEtat } from "../logique/etat";
import { argent, duree, etape, nomLigne, precision, quantite } from "../logique/format";
import { lancer } from "../logique/minuteurs";
import { avis, BoutonPdf, Fenetre, Icone, Pas } from "./Composants";

export const BoutonMinuteur = ({ cle, nom, minutes }: { cle: string; nom: string; minutes: number }) => (
  <button type="button" className="bouton second petit" onClick={() => lancer(cle, nom, minutes)}><Icone nom="minuteur" />{duree(minutes)}</button>
);

export function PageRecette({ id }: { id: string }) {
  const e = useEtat(), r = plat(parId.has(id) ? id : RECETTES[0].id), [portions, setPortions] = useState(e.portions), [ouvert, setOuvert] = useState(false);
  const favori = e.favoris.includes(r.id), exclu = e.exclus.includes(r.id), prevu = e.semaine.plats.includes(r.id);
  return (
    <main className="recette">
      <a className="retour" href="#/recettes"><Icone nom="arriere" />{t("Tous les plats", "All dishes")}</a>
      <header className="recette-tete">
        <div>
          <h1>{r.nom}</h1>
          <p className="accroche">{r.accroche}</p>
          <dl className="fiche">
            <div><dt>{t("Temps total", "Total time")}</dt><dd>{duree(r.temps)}</dd></div>
            <div><dt>{t("Ton travail", "Your work")}</dt><dd>{duree(r.actif)}</dd></div>
            <div><dt>{t("Coût estimé", "Estimated cost")}</dt><dd>{argent(coutRecette(r, portions))}</dd></div>
          </dl>
          <div className="actions">
            <a className="bouton" href={`#/cuisiner/${r.id}/${portions}`}>{t("Cuisiner pas à pas", "Cook step by step")}</a>
            {prevu ? <><span className="prevu"><Icone nom="coche" />{t("Au menu cette semaine", "On this week's menu")}</span>{e.semaine.plats.length > MIN_PLATS && <button type="button" className="bouton discret" onClick={() => avis(t("Retiré du menu", "Removed from the menu"), agir({ type: "retirer", id: r.id }))}>{t("Retirer", "Remove")}</button>}</> : <button type="button" className="bouton second" onClick={() => setOuvert(true)}>{t("Mettre au menu", "Add to menu")}</button>}
            <BoutonPdf quoi="recettes" plats={[r.id]} portions={portions} enfants="PDF" />
          </div>
          <div className="actions">
            <button type="button" className="bouton discret" aria-pressed={favori} onClick={() => agir({ type: "favori", id: r.id })}><Icone nom="coeur" plein={favori} />{favori ? t("Dans tes favoris", "In your favourites") : t("Ajouter aux favoris", "Add to favourites")}</button>
            <button type="button" className="bouton discret" aria-pressed={exclu} onClick={() => avis(exclu ? t("Ce plat peut revenir", "This dish can come back") : t("Ce plat ne sortira plus", "This dish will not come up again"), agir({ type: "exclure", id: r.id }))}>{exclu ? t("Le proposer à nouveau", "Suggest it again") : t("Ne plus le proposer", "Stop suggesting it")}</button>
          </div>
        </div>
        <Assiette recette={r} className="assiette" />
      </header>
      <div className="recette-corps">
        <section>
          <h2>{t("Ingrédients", "Ingredients")}</h2>
          <Pas valeur={portions} min={2} max={8} pas={2} nom={t("portion,portions", "serving,servings").split(",") as [string, string]} onChange={setPortions} />
          <ul className="ingredients">{r.ingredients.map((l) => <li key={l.id}><span>{quantite(l, portions)}</span><span>{nomLigne(l, portions)}{(l.note || l.option) && <small>{precision(l, portions)}</small>}</span></li>)}</ul>
        </section>
        <section>
          <h2>{t("Étapes", "Steps")}</h2>
          <ol className="etapes">{r.etapes.map((x, i) => <li key={i}><p>{etape(x.texte, portions)}</p>{x.minutes && <BoutonMinuteur cle={`${r.id}-${i}`} nom={r.court} minutes={x.minutes} />}</li>)}</ol>
          <div className="notes">
            <p><b>{t("Le truc.", "The trick.")}</b> {r.astuce}</p>
            <p><b>{t("Les restes.", "Leftovers.")}</b> {r.conserver}{r.congele ? t(" Se congèle bien, 2 à 3 mois.", " Freezes well, 2 to 3 months.") : ""}</p>
            {portions > 4 && <p><b>{t("Grosse quantité.", "Big batch.")}</b> {t("Cuis la viande en deux fois et compte quelques minutes de plus.", "Cook the meat in two batches and allow a few more minutes.")}</p>}
          </div>
        </section>
      </div>
      {ouvert && <Fenetre titre={t("Mettre au menu", "Add to menu")} fermer={() => setOuvert(false)}>
        {e.semaine.plats.length < MAX_PLATS && <button type="button" className="bouton" onClick={() => { avis(t("Ajouté à ta semaine", "Added to your week"), agir({ type: "ajouter", id: r.id })); setOuvert(false); }}><Icone nom="plus" />{t("L'ajouter en plus", "Add it as an extra")}</button>}
        <p className="ou">{e.semaine.plats.length < MAX_PLATS ? t("Ou à la place de :", "Or instead of:") : t("À la place de :", "Instead of:")}</p>
        <div className="places">{e.semaine.plats.map((p, i) => <button key={p} type="button" className="vignette" onClick={() => { avis(t("Ajouté à ta semaine", "Added to your week"), agir({ type: "choisir", place: i, id: r.id })); setOuvert(false); }}><Assiette recette={plat(p)} className="assiette" /><span className="nom">{plat(p).nom}</span></button>)}</div></Fenetre>}
    </main>
  );
}
