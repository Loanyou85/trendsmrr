import { EDITEUR } from "@/lib/editeur";
export const Contact = () => EDITEUR.email ? <a href={`mailto:${EDITEUR.email}`}>{EDITEUR.email}</a> : <>adresse à compléter avant l&apos;ouverture des ventes</>;
