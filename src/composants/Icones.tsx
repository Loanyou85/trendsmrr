const P = { width: 18, height: 18, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
export const Fleche = () => <svg {...P} className="fleche"><path d="M4 10h12M11 5l5 5-5 5" /></svg>;
export const Retour = () => <svg {...P}><path d="M16 10H4M9 5l-5 5 5 5" /></svg>;
export const Coche = () => <svg {...P} strokeWidth={2.4}><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>;
export const Verrou = () => <svg {...P}><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></svg>;
