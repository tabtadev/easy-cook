import { useEffect, useRef, useState, type ReactNode } from "react";
import { exporter, type Quoi } from "../pdf/exporter";

const TRACES = {
  changer: "M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5",
  epingle: "M9 4h6l-.8 6.2 3.3 3.3v1.5h-11v-1.5l3.3-3.3zM12 15v5.5",
  coeur: "M12 20S4 15.2 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15.2 12 20 12 20z",
  telecharger: "M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14",
  copier: "M9 9h10v11H9zM5 15V4h10",
  recherche: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.2 16.2 21 21",
  fermer: "M6 6l12 12M18 6 6 18",
  avant: "M9 5l7 7-7 7", arriere: "M15 5l-7 7 7 7", bas: "M6 9l6 6 6-6",
  moins: "M6 12h12", plus: "M12 6v12M6 12h12",
  minuteur: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9.5 2.5h5",
  partager: "M12 15V4M8 7.5 12 3.5l4 4M6 12v8h12v-8",
  liste: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  main: "M8 12.5V6.2a1.6 1.6 0 0 1 3.2 0V11M11.2 11V4.6a1.6 1.6 0 0 1 3.2 0V11M14.4 11V6.4a1.6 1.6 0 0 1 3.2 0v8.1c0 3.6-2.4 6-5.7 6-2.6 0-4-1.2-5.3-3.5l-2.3-4.2a1.5 1.5 0 0 1 2.5-1.6L8 12.5",
  coche: "M5 12.5 10 17.5 19.5 7",
} as const;
export const Icone = ({ nom, plein }: { nom: keyof typeof TRACES; plein?: boolean }) => (
  <svg className="icone" viewBox="0 0 24 24" aria-hidden="true"><path d={TRACES[nom]} fill={plein ? "currentColor" : "none"} /></svg>
);

export const Pas = ({ valeur, min, max, pas = 1, nom, onChange }: { valeur: number; min: number; max: number; pas?: number; nom: [string, string]; onChange: (n: number) => void }) => (
  <div className="pas" role="group" aria-label={nom[1]}>
    <button type="button" aria-label={`Moins de ${nom[1]}`} disabled={valeur <= min} onClick={() => onChange(valeur - pas)}><Icone nom="moins" /></button>
    <span aria-live="polite"><b>{valeur}</b> {nom[valeur > 1 ? 1 : 0]}</span>
    <button type="button" aria-label={`Plus de ${nom[1]}`} disabled={valeur >= max} onClick={() => onChange(valeur + pas)}><Icone nom="plus" /></button>
  </div>
);

// ---------- message bref ----------
let montrer: (t: string, action?: () => void, nom?: string) => void = () => {};
/** Un mot en bas de l'écran, avec un bouton « Annuler » si l'action se défait. */
export const avis = (t: string, action?: () => void, nom = "Annuler") => montrer(t, action, nom);

/** Un téléphone ou une tablette, où « Partager » ouvre Messages, Notes, WhatsApp… */
export const TACTILE = matchMedia("(pointer: coarse)").matches;
export const partager = (d: ShareData) => navigator.share(d).catch((e: Error) => { if (e.name !== "AbortError") avis("Le partage n'a pas marché."); });
export function Avis() {
  const [m, setM] = useState<{ texte: string; action?: () => void; nom?: string } | null>(null), minuterie = useRef(0);
  montrer = (texte, action, nom) => { setM({ texte, action, nom }); clearTimeout(minuterie.current); minuterie.current = window.setTimeout(() => setM(null), action ? 7000 : 3200); };
  return <div className="avis" role="status" data-visible={!!m || undefined}>{m?.texte}{m?.action && <button type="button" onClick={() => { setM(null); m.action!(); }}>{m.nom}</button>}</div>;
}

export async function copier(texte: string, reussi: string) {
  try { await navigator.clipboard.writeText(texte); avis(reussi); } catch { avis("La copie n'a pas marché. Essaie le PDF."); }
}

// ---------- export PDF ----------
export function BoutonPdf({ quoi, plats, portions, enfants = "Télécharger en PDF", discret, fini }: { quoi: Quoi; plats: string[]; portions?: number; enfants?: ReactNode; discret?: boolean; fini?: () => void }) {
  const [occupe, setOccupe] = useState(false);
  const partir = async () => {
    setOccupe(true);
    try {
      const fichier = await exporter(quoi, plats, portions), envoi = { files: [fichier] };
      if (TACTILE && navigator.canShare?.(envoi)) avis("PDF téléchargé", () => partager(envoi), "Envoyer");
      else avis("PDF téléchargé");
      fini?.();
    } catch (e) { console.error(e); avis("Le PDF n'a pas pu être créé. Réessaie."); } finally { setOccupe(false); }
  };
  return <button type="button" className={discret ? "bouton discret" : "bouton second"} onClick={partir} disabled={occupe}><Icone nom="telecharger" />{occupe ? "Préparation…" : enfants}</button>;
}

export function MenuPdf({ plats }: { plats: string[] }) {
  const [ouvert, setOuvert] = useState(false), boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !boite.current?.contains(e.target as Node)) setOuvert(false); };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", dehors);
    return () => { document.removeEventListener("pointerdown", dehors); document.removeEventListener("keydown", dehors); };
  }, [ouvert]);
  return (
    <div className="menu" ref={boite}>
      <button type="button" className="bouton second" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}><Icone nom="telecharger" />Télécharger en PDF<Icone nom="bas" /></button>
      {ouvert && (
        <div className="menu-choix">
          <BoutonPdf quoi="tout" plats={plats} enfants="Tout : liste et recettes" discret fini={() => setOuvert(false)} />
          <BoutonPdf quoi="liste" plats={plats} enfants="Seulement la liste" discret fini={() => setOuvert(false)} />
          <BoutonPdf quoi="recettes" plats={plats} enfants="Seulement les recettes" discret fini={() => setOuvert(false)} />
        </div>
      )}
    </div>
  );
}

export function Fenetre({ titre, fermer, children }: { titre: string; fermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="fenetre" onClose={fermer} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }} aria-label={titre}>
      <div className="fenetre-tete"><h2>{titre}</h2><button type="button" className="rond" aria-label="Fermer" onClick={() => ref.current?.close()}><Icone nom="fermer" /></button></div>
      {children}
    </dialog>
  );
}
