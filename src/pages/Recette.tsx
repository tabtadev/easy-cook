import { useState } from "react";
import { Assiette } from "../assiette/Assiette";
import { parId, RECETTES } from "../donnees/recettes";
import { coutRecette } from "../logique/epicerie";
import { agir, MAX_PLATS, MIN_PLATS, useEtat } from "../logique/etat";
import { dollars, duree, etape, nomLigne, precision, quantite } from "../logique/format";
import { lancer } from "../logique/minuteurs";
import { avis, BoutonPdf, Fenetre, Icone, Pas } from "./Composants";

export const BoutonMinuteur = ({ cle, nom, minutes }: { cle: string; nom: string; minutes: number }) => (
  <button type="button" className="bouton second petit" onClick={() => lancer(cle, nom, minutes)}><Icone nom="minuteur" />{duree(minutes)}</button>
);

export function PageRecette({ id }: { id: string }) {
  const e = useEtat(), r = parId.get(id) ?? RECETTES[0], [portions, setPortions] = useState(e.portions), [ouvert, setOuvert] = useState(false);
  const favori = e.favoris.includes(r.id), exclu = e.exclus.includes(r.id), prevu = e.semaine.plats.includes(r.id);
  return (
    <main className="recette">
      <a className="retour" href="#/recettes"><Icone nom="arriere" />Tous les plats</a>
      <header className="recette-tete">
        <div>
          <h1>{r.nom}</h1>
          <p className="accroche">{r.accroche}</p>
          <dl className="fiche">
            <div><dt>Temps total</dt><dd>{duree(r.temps)}</dd></div>
            <div><dt>Ton travail</dt><dd>{duree(r.actif)}</dd></div>
            <div><dt>Coût estimé</dt><dd>{dollars(coutRecette(r, portions))}</dd></div>
          </dl>
          <div className="actions">
            <a className="bouton" href={`#/cuisiner/${r.id}/${portions}`}>Cuisiner pas à pas</a>
            {prevu ? <><span className="prevu"><Icone nom="coche" />Au menu cette semaine</span>{e.semaine.plats.length > MIN_PLATS && <button type="button" className="bouton discret" onClick={() => avis("Retiré du menu", agir({ type: "retirer", id: r.id }))}>Retirer</button>}</> : <button type="button" className="bouton second" onClick={() => setOuvert(true)}>Mettre au menu</button>}
            <BoutonPdf quoi="recettes" plats={[r.id]} portions={portions} enfants="PDF" />
          </div>
          <div className="actions">
            <button type="button" className="bouton discret" aria-pressed={favori} onClick={() => agir({ type: "favori", id: r.id })}><Icone nom="coeur" plein={favori} />{favori ? "Dans tes favoris" : "Ajouter aux favoris"}</button>
            <button type="button" className="bouton discret" aria-pressed={exclu} onClick={() => avis(exclu ? "Ce plat peut revenir" : "Ce plat ne sortira plus", agir({ type: "exclure", id: r.id }))}>{exclu ? "Le proposer à nouveau" : "Ne plus le proposer"}</button>
          </div>
        </div>
        <Assiette recette={r} className="assiette" />
      </header>
      <div className="recette-corps">
        <section>
          <h2>Ingrédients</h2>
          <Pas valeur={portions} min={2} max={8} pas={2} nom={["portion", "portions"]} onChange={setPortions} />
          <ul className="ingredients">{r.ingredients.map((l) => <li key={l.id}><span>{quantite(l, portions)}</span><span>{nomLigne(l, portions)}{(l.note || l.option) && <small>{precision(l, portions)}</small>}</span></li>)}</ul>
        </section>
        <section>
          <h2>Étapes</h2>
          <ol className="etapes">{r.etapes.map((x, i) => <li key={i}><p>{etape(x.texte, portions)}</p>{x.minutes && <BoutonMinuteur cle={`${r.id}-${i}`} nom={r.court} minutes={x.minutes} />}</li>)}</ol>
          <div className="notes">
            <p><b>Le truc.</b> {r.astuce}</p>
            <p><b>Les restes.</b> {r.conserver}{r.congele ? " Se congèle bien, 2 à 3 mois." : ""}</p>
            {portions > 4 && <p><b>Grosse quantité.</b> Cuis la viande en deux fois et compte quelques minutes de plus.</p>}
          </div>
        </section>
      </div>
      {ouvert && <Fenetre titre="Mettre au menu" fermer={() => setOuvert(false)}>
        {e.semaine.plats.length < MAX_PLATS && <button type="button" className="bouton" onClick={() => { avis("Ajouté à ta semaine", agir({ type: "ajouter", id: r.id })); setOuvert(false); }}><Icone nom="plus" />L'ajouter en plus</button>}
        <p className="ou">{e.semaine.plats.length < MAX_PLATS ? "Ou à la place de :" : "À la place de :"}</p>
        <div className="places">{e.semaine.plats.map((p, i) => <button key={p} type="button" className="vignette" onClick={() => { avis("Ajouté à ta semaine", agir({ type: "choisir", place: i, id: r.id })); setOuvert(false); }}><Assiette recette={parId.get(p)!} className="assiette" /><span className="nom">{parId.get(p)!.nom}</span></button>)}</div></Fenetre>}
    </main>
  );
}
