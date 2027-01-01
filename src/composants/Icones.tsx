const P = { width: 18, height: 18, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
export const Fleche = () => <svg {...P} className="fleche"><path d="M4 10h12M11 5l5 5-5 5" /></svg>;
export const Retour = () => <svg {...P}><path d="M16 10H4M9 5l-5 5 5 5" /></svg>;
export const Coche = () => <svg {...P} strokeWidth={2.6}><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>;
export const Envoyer = () => <svg {...P} strokeWidth={2.4}><path d="M10 16V4M5 9l5-5 5 5" /></svg>;
export const Plus = () => <svg {...P} className="plus"><path d="M10 4v12M4 10h12" /></svg>;
