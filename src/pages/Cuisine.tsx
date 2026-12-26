import { useEffect, useState } from "react";
import { parId, RECETTES } from "../donnees/recettes";
import { aller } from "../logique/adresse";
import { etapeEnCours, noterEtape, oublierEtape } from "../logique/brouillons";
import { agir, useEtat } from "../logique/etat";
import { etape, nomLigne, precision, quantite } from "../logique/format";
import { avis, Icone } from "./Composants";
import { BoutonMinuteur } from "./Recette";

/** Une étape à la fois, en gros, pour cuisiner avec l'écran posé sur le comptoir. */
export function Cuisine({ id, combien }: { id: string; combien: number }) {
  const e = useEtat(), r = parId.get(id) ?? RECETTES[0], portions = [2, 4, 6, 8].includes(combien) ? combien : e.portions, dernier = r.etapes.length, [n, setN] = useState(() => Math.min(etapeEnCours(r.id), dernier));
  const passer = (x: number) => setN(Math.min(dernier, Math.max(0, x)));
  useEffect(() => { if (n) avis(`On reprend à l'étape ${n}`, () => setN(0), "Recommencer"); }, []);
  useEffect(() => { noterEtape(r.id, n); }, [r.id, n]);
  useEffect(() => {
    const touche = (ev: KeyboardEvent) => { if (ev.key === "ArrowRight") setN((x) => Math.min(dernier, x + 1)); if (ev.key === "ArrowLeft") setN((x) => Math.max(0, x - 1)); if (ev.key === "Escape") location.hash = `#/recette/${id}`; };
    let verrou: WakeLockSentinel | undefined;
    const veiller = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").then((v) => (verrou = v), () => {}); };
    veiller(); // l'écran reste allumé
    window.addEventListener("keydown", touche);
    document.addEventListener("visibilitychange", veiller);
    return () => { window.removeEventListener("keydown", touche); document.removeEventListener("visibilitychange", veiller); void verrou?.release(); };
  }, [id, dernier]);
  const x = r.etapes[n - 1];
  return (
    <main className="cuisine">
      <header><p>{r.nom}</p><progress max={dernier} value={n} aria-label={`Étape ${n} sur ${dernier}`} /><a className="rond" href={`#/recette/${r.id}`} aria-label="Quitter"><Icone nom="fermer" /></a></header>
      <div className="cuisine-corps" key={n}>
        {n === 0 ? (<><h1>Sors tout sur le comptoir</h1><ul className="ingredients">{r.ingredients.map((l) => <li key={l.id}><span>{quantite(l, portions)}</span><span>{nomLigne(l, portions)}{(l.note || l.option) && <small>{precision(l, portions)}</small>}</span></li>)}</ul></>)
          : (<><p className="numero">Étape {n} sur {dernier}</p><h1 className="consigne">{etape(x.texte, portions)}</h1>{x.minutes && <BoutonMinuteur cle={`${r.id}-${n - 1}`} nom={r.court} minutes={x.minutes} />}</>)}
      </div>
      <footer>
        <button type="button" className="bouton second" disabled={n === 0} onClick={() => passer(n - 1)}><Icone nom="arriere" />Avant</button>
        {n < dernier ? <button type="button" className="bouton" onClick={() => passer(n + 1)}>{n === 0 ? "Commencer" : "Suivant"}<Icone nom="avant" /></button>
          : <button type="button" className="bouton" onClick={() => { oublierEtape(); if (e.semaine.plats.includes(r.id) && !e.semaine.cuisines.includes(r.id)) agir({ type: "cuisine", id: r.id }); aller("#/"); }}><Icone nom="coche" />C'est prêt</button>}
      </footer>
    </main>
  );
}
