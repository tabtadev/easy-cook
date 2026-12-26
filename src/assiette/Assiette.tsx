import { memo, useEffect, useRef, useState } from "react";
import type { Recette } from "../donnees/recettes";
import { dessiner, type Forme } from "./couches";

const trace = (f: Forme, i: number) => <path key={i} d={f.d} fill={f.f ?? "none"} stroke={f.s} strokeWidth={f.w} opacity={f.o} strokeLinecap="round" strokeLinejoin="round" />;

interface Props { recette: Recette; className?: string }

export const Assiette = memo(function Assiette({ recette, className }: Props) {
  const { vaisselle, plat, transform } = dessiner(recette.id, recette.support, recette.couches);
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" focusable="false">
      {vaisselle.map(trace)}
      <g transform={transform}>{plat.map(trace)}</g>
    </svg>
  );
});

/** Dans une longue grille, un plat ne se dessine qu'en approchant de l'écran : l'ouverture reste vive sur un vieux téléphone. */
export function AssietteTardive({ recette, className }: Props) {
  const place = useRef<SVGSVGElement>(null), [proche, setProche] = useState(false);
  useEffect(() => {
    if (proche) return;
    const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) setProche(true); }, { rootMargin: "700px 0px" });
    o.observe(place.current!);
    return () => o.disconnect();
  }, [proche]);
  return proche ? <Assiette recette={recette} className={className} /> : <svg ref={place} viewBox="0 0 400 400" className={className} aria-hidden="true"><circle cx="200" cy="200" r="186" fill="currentColor" opacity="0.07" /></svg>;
}
