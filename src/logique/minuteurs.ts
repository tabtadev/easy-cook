import { useEffect, useState, useSyncExternalStore } from "react";

export interface Minuteur { cle: string; nom: string; fin: number; sonne: boolean }

const CLE = "popote-minuteurs";
/** Un téléphone ferme parfois la page en arrière-plan : les minuteurs doivent survivre. */
function reprendre(): Minuteur[] {
  try { return (JSON.parse(localStorage.getItem(CLE) ?? "[]") as Minuteur[]).filter((m) => typeof m.fin === "number" && m.fin > Date.now() - 30 * 60_000); } catch { return []; }
}
let liste: Minuteur[] = typeof localStorage === "undefined" ? [] : reprendre();
const abonnes = new Set<() => void>();
const publier = (l: Minuteur[]) => {
  liste = l;
  try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { /* sans mémoire, le minuteur marche quand même */ }
  abonnes.forEach((f) => f());
};
let audio: AudioContext | null = null;

function sonner() {
  navigator.vibrate?.([300, 150, 300, 150, 300]);
  if (!audio) return;
  for (let i = 0; i < 6; i++) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.32;
    o.frequency.value = i % 2 ? 880 : 1175;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.28);
  }
}

export function lancer(cle: string, nom: string, minutes: number) {
  try { // le navigateur exige un clic avant de pouvoir sonner ; sans son, le minuteur doit partir quand même
    audio ??= new AudioContext();
    void audio.resume();
  } catch { audio = null; }
  publier([...liste.filter((m) => m.cle !== cle), { cle, nom, fin: Date.now() + minutes * 60_000, sonne: false }]);
}
export const arreter = (cle: string) => publier(liste.filter((m) => m.cle !== cle));
export const ajouterMinute = (cle: string) => publier(liste.map((m) => (m.cle === cle ? { ...m, fin: Math.max(m.fin, Date.now()) + 60_000, sonne: false } : m)));

if (typeof window !== "undefined") setInterval(() => {
  if (liste.some((m) => !m.sonne && m.fin <= Date.now())) { sonner(); publier(liste.map((m) => (m.fin <= Date.now() ? { ...m, sonne: true } : m))); }
}, 500);

export const useMinuteurs = () => useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => liste);

/** Force un nouvel affichage chaque seconde tant qu'un minuteur tourne. */
export function useSeconde(actif: boolean) {
  const [, tic] = useState(0);
  useEffect(() => {
    if (!actif) return;
    const t = setInterval(() => tic((n) => n + 1), 500);
    return () => clearInterval(t);
  }, [actif]);
}
export const compteARebours = (fin: number) => {
  const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
