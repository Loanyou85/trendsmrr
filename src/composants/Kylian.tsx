/** Le coach du site. C'est une IA : son nom est toujours accompagné de cette mention, et son portrait est un dessin. */
export const COACH = "Kylian";
export function Portrait({ taille = 36 }: { taille?: number }) {
  return <svg className="portrait" width={taille} height={taille} viewBox="0 0 40 40" aria-hidden="true">
    <defs><linearGradient id="ky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8dbbff" /><stop offset="1" stopColor="#1a4fe0" /></linearGradient></defs>
    <circle cx="20" cy="20" r="20" fill="url(#ky)" />
    <path d="M9 40c0-8 4.5-12 11-12s11 4 11 12z" fill="#0b1226" /><rect x="11" y="10" width="18" height="16" rx="7.5" fill="#fff" />
    <rect x="13.5" y="14" width="13" height="6.5" rx="3.25" fill="#0b1226" /><circle cx="17" cy="17.25" r="1.4" fill="#7db0ff" /><circle cx="23" cy="17.25" r="1.4" fill="#7db0ff" />
    <path d="M20 10V6.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /><circle cx="20" cy="5.5" r="1.8" fill="#fff" />
  </svg>;
}
