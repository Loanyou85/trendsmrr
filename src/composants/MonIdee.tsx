import { enregistrerMonIdee } from "@/app/app/actions";
import { LIMITES, type Mienne } from "@/lib/projet";

const CHAMPS = [
  ["nom", "Son nom", "Le carnet des profs de musique", LIMITES.nom], ["cible", "Pour qui ?", "professeurs de musique", LIMITES.cible],
  ["probleme", "Quel problème il règle ?", "Leurs élèves oublient les exercices entre deux cours.", LIMITES.probleme], ["pitch", "Ce qu'il fait, en une phrase", "L'élève sait quoi travailler jusqu'au prochain cours.", LIMITES.pitch],
] as const;
/** Pour qui arrive avec son idée : il l'écrit, et le prompt part d'elle. */
export function MonIdee({ m, erreur }: { m?: Mienne; erreur: boolean }) {
  return <form action={enregistrerMonIdee} className="pile">
    {erreur && <p className="erreur" role="alert">Ton idée n&apos;a pas pu être enregistrée. Remplis chaque case, avec au moins une fonction et un prix entre 1 et 999 €.</p>}
    {CHAMPS.map(([nom, t, ex, max]) => <label className="champ" key={nom}><span>{t}</span><input name={nom} required maxLength={max} placeholder={`Ex. : ${ex}`} defaultValue={m?.[nom]} /></label>)}
    {[1, 2, 3].map((n) => <label className="champ" key={n}><span>{n === 1 ? "La fonction la plus importante" : `Fonction ${n} (facultatif)`}</span><input name={`fonction${n}`} required={n === 1} maxLength={LIMITES.fonction} defaultValue={m?.fonctions[n - 1]} /></label>)}
    <label className="champ"><span>Prix par mois (€)</span><input name="prix" type="number" required min={1} max={999} step={1} inputMode="numeric" defaultValue={m?.prix ?? 19} /></label>
    <div><button className="bouton">Écrire mon prompt avec mon idée</button></div>
  </form>;
}
