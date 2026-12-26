import { useState } from "react";
import { Assiette } from "../assiette/Assiette";
import { ingredient } from "../donnees/ingredients";
import { parId, type Recette } from "../donnees/recettes";
import { coutRecette, faireListe, prixUnitaire, totalCaisse } from "../logique/epicerie";
import { aller } from "../logique/adresse";
import { agir, isoLocal, MAX_PLATS, MIN_PLATS, lireEtat, useEtat } from "../logique/etat";
import { dateLongue, dollars, duree, liste, majuscule, minuscule } from "../logique/format";
import { listeDe, listes } from "../logique/listes";
import { raisons } from "../logique/planifier";
import { avis, copier, Fenetre, Icone, MenuPdf, Pas } from "./Composants";
import { Catalogue, pigerDans } from "./Recettes";

const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);

function Plat({ r, place, choisir }: { r: Recette; place: number; choisir: () => void }) {
  const { semaine: s, portions } = useEtat(), garde = s.gardes.includes(r.id), cuisine = s.cuisines.includes(r.id);
  const changer = () => avis(`Remplacé : ${r.court}`, agir({ type: "changer", place }));
  return (
    <article className="plat" data-cuisine={(s.validee && cuisine) || undefined}>
      <a href={`#/recette/${r.id}`} className="plat-lien">
        <Assiette key={r.id} recette={r} className="assiette tourne" />
        <h2>{r.nom}</h2>
      </a>
      {s.plats.length > MIN_PLATS && <button type="button" className="rond retirer" aria-label={`Retirer ${r.nom}`} title="Retirer ce plat" onClick={() => avis(`Retiré : ${r.court}`, agir({ type: "retirer", id: r.id }))}><Icone nom="fermer" /></button>}
      <p className="accroche">{r.accroche}</p>
      <p className="faits"><span>{duree(r.temps)}</span><span>{dollars(coutRecette(r, portions))}</span><span>{r.base}</span></p>
      {s.validee ? (
        <div className="plat-actions">
          <a className="bouton second" href={`#/cuisiner/${r.id}`}>Cuisiner</a>
          <button type="button" className="bouton discret" aria-pressed={cuisine} onClick={() => agir({ type: "cuisine", id: r.id })}><Icone nom="coche" />{cuisine ? "C'est fait" : "Marquer fait"}</button>
          {!cuisine && <button type="button" className="bouton discret" onClick={changer}>Changer</button>}
        </div>
      ) : (
        <div className="plat-actions">
          <button type="button" className="bouton second" onClick={changer}><Icone nom="changer" />Changer</button>
          <button type="button" className="bouton discret" onClick={choisir}>Choisir</button>
          <button type="button" className="bouton discret" aria-pressed={garde} onClick={() => agir({ type: "garder", id: r.id })}><Icone nom="epingle" plein={garde} />{garde ? "Gardé" : "Garder"}</button>
        </div>
      )}
    </article>
  );
}

export function Semaine() {
  const e = useEtat(), s = e.semaine, [place, setPlace] = useState<number | null>(null), plats = s.plats.map((id) => parId.get(id)!);
  const articles = faireListe(s.plats, e.portions, s.choix, e.stock), caisse = totalCaisse(articles), utilise = plats.reduce((t, r) => t + coutRecette(r, e.portions), 0);
  // ce qu'on achète en plus et qui se garde : du plus cher au moins cher
  const restes = articles.filter((a) => a.lieu === "acheter" && ingredient(a.id).garde).map((a) => ({ nom: minuscule(a.nom.replace(/ \(.*/, "")), v: Math.max(0, a.prix - Math.max(0, a.besoin - a.reste) * prixUnitaire(a.id)) })).sort((a, b) => b.v - a.v);
  const plusTard = restes.reduce((t, x) => t + x.v, 0);
  const [an, m, j] = s.debut.split("-").map(Number), finie = s.validee && isoLocal(new Date()) >= isoLocal(new Date(an, m - 1, j + 6)), pourquoi = raisons(s.plats), pige = listeDe(e.liste, e.favoris);
  const nombre = (n: number) => {
    const annuler = agir({ type: "nombre", n }), apres = lireEtat().semaine.plats, parti = plats.find((r) => !apres.includes(r.id)), venu = apres.find((id) => !s.plats.includes(id));
    if (parti) avis(`Retiré : ${parti.court}`, annuler);
    else if (venu) avis(`Ajouté : ${parId.get(venu)!.court}`, annuler);
  };
  const suivante = () => { avis("Nouvelle semaine proposée", agir({ type: "nouvelleSemaine" })); window.scrollTo(0, 0); };
  const lien = () => copier(`${location.origin}${location.pathname}#/partage?p=${s.plats.join(",")}&n=${e.portions}`, "Lien copié");
  return (
    <main className="semaine">
      <header className="tete">
        <p className="date">Semaine du {dateLongue(s.debut)}</p>
        <h1>{majuscule(liste(plats.map((r) => r.court)))}</h1>
        {finie && <p className="note-bande">Cette semaine est finie. <button type="button" className="lien" onClick={() => suivante()}>Préparer la suivante</button></p>}
        <div className="reglages">
            <Pas valeur={plats.length} min={MIN_PLATS} max={MAX_PLATS} nom={["plat", "plats"]} onChange={nombre} />
            <Pas valeur={e.portions} min={2} max={8} pas={2} nom={["portion", "portions"]} onChange={(n) => agir({ type: "portions", n })} />
            <label className="choix-liste"><span>Au hasard dans</span>
              <select value={pige.id} onChange={(ev) => pigerDans(ev.target.value)}>{listes(e.favoris).map((x) => <option key={x.id} value={x.id} disabled={!x.plats.length}>{x.nom} ({x.plats.length})</option>)}</select>
              <Icone nom="bas" />
            </label>
            <button type="button" className="bouton second" onClick={() => avis("Nouveaux plats", agir({ type: "toutChanger" }))}><Icone nom="changer" />{s.gardes.length && s.gardes.length < plats.length ? "Changer les autres" : "Tout changer"}</button>
            <a className="bouton second" href="#/choisir"><Icone nom="main" />Choisir moi-même</a>
        </div>
        {pige.plats.length < plats.length && !s.validee && <p className="petit-texte">{pige.nom} ne compte que {pige.plats.length} {pige.plats.length > 1 ? "plats" : "plat"} : la liste Défaut complète ta semaine.</p>}
      </header>

      <div className="table" data-n={plats.length}>{plats.map((r, i) => <Plat key={i} r={r} place={i} choisir={() => setPlace(i)} />)}</div>

      <section className="addition" aria-label="Prix estimé">
        <div>
          <p className="total">Environ <strong>{dollars(caisse)}</strong> à la caisse</p>
          <p>{plats.length * e.portions} portions, soit {dollars(utilise / (plats.length * e.portions), true)} chacune en comptant seulement ce que tu utilises.{plusTard > 5 && ` Dans ce total, environ ${dollars(plusTard)} de produits qui se gardent resteront pour les semaines suivantes : ${liste(restes.slice(0, 3).map((x) => x.nom))}.`}</p>
        </div>
        <div className="actions">
          {s.validee ? <a className="bouton" href="#/epicerie"><Icone nom="liste" />Voir la liste d'épicerie</a> : <button type="button" className="bouton" onClick={() => { agir({ type: "valider" }); aller("#/epicerie"); }}>On prend ça</button>}
          <MenuPdf plats={s.plats} />
          {!local && <button type="button" className="bouton discret" onClick={lien}><Icone nom="partager" />Copier le lien</button>}
          {s.validee && <button type="button" className="bouton discret" onClick={() => suivante()}>Semaine suivante</button>}
        </div>
      </section>

      {pourquoi.length > 0 && !s.validee && <section className="pourquoi"><h2>Pourquoi ces plats ensemble</h2><ul>{pourquoi.map((x) => <li key={x}>{majuscule(x)}</li>)}</ul></section>}
      {e.historique.length > 0 && <section className="historique"><h2>Les semaines passées</h2><ul>{e.historique.slice(0, 6).map((h) => <li key={h.debut}><span>{dateLongue(h.debut)}</span>{majuscule(liste(h.plats.map((id) => parId.get(id)!.court)))}</li>)}</ul></section>}

      {place != null && <Fenetre titre={`À la place de ${plats[place].court}`} fermer={() => setPlace(null)}><Catalogue prendre={(id) => { agir({ type: "choisir", place, id }); setPlace(null); }} /></Fenetre>}
    </main>
  );
}
