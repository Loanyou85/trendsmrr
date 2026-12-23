"use client";
type P = { nom: string; min: number; max: number; pas?: number; valeur: number; texte: string; change: (n: number) => void; bornes?: [string, string]; muet?: boolean };
/** Curseur maison : la partie parcourue est remplie, la valeur est toujours lisible. */
export function Curseur({ nom, min, max, pas = 1, valeur, texte, change, bornes, muet }: P) {
  return (
    <label className="reglage">
      <span className={muet ? "saut" : undefined}>{nom}<strong className="nombre">{texte}</strong></span>
      <input type="range" min={min} max={max} step={pas} value={valeur} aria-valuetext={texte} onChange={(e) => change(Number(e.target.value))} style={{ "--p": (valeur - min) / (max - min) } as React.CSSProperties} />
      {bornes && <span className="bornes" aria-hidden="true"><small>{bornes[0]}</small><small>{bornes[1]}</small></span>}
    </label>
  );
}
