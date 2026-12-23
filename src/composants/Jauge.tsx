const N = 41, CX = 120, CY = 118;
// Arrondi fixe : le serveur et le navigateur doivent écrire exactement les mêmes coordonnées.
const pt = (r: number, k: number) => { const a = Math.PI * (1 - k); return [(CX + r * Math.cos(a)).toFixed(2), (CY - r * Math.sin(a)).toFixed(2)]; };
/** Demi-cadran gradué. part : de 0 à 1. */
export function Jauge({ part, children }: { part: number; children: React.ReactNode }) {
  const [x, y] = pt(97, part);
  return (
    <div className="jauge-arc"><svg viewBox="0 0 240 128" aria-hidden="true">
      {Array.from({ length: N }, (_, i) => { const k = i / (N - 1), [x1, y1] = pt(90, k), [x2, y2] = pt(104, k); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={k <= part ? "allume" : ""} />; })}
      <circle cx={x} cy={y} r="8" />
    </svg><div>{children}</div></div>
  );
}
