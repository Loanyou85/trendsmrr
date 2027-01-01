import { nouveauSaas, ouvrirSaas, supprimerSaas } from "@/app/app/actions";
import { forfait, nbSaas, type Niveau } from "@/lib/offres";
/** Les SaaS du compte. Un seul est ouvert à la fois : c'est celui dont Claude s'occupe. */
export function MesSaas({ ouvert, autres, offre, erreur }: { ouvert: string | null; autres: { id: string; nom: string }[]; offre: Niveau; erreur?: boolean }) {
  const f = forfait(offre), n = autres.length + (ouvert ? 1 : 0);
  if (f.saas === 1 && !autres.length) return null;
  return <section className="bloc"><h2>Tes SaaS</h2><p className="petit doux">Offre {f.nom} : {nbSaas(f)}. Claude travaille sur celui qui est ouvert.</p>
    {erreur && <p className="erreur" role="alert">Coche la case pour confirmer.</p>}
    <ul className="connexions">{ouvert && <li><strong>{ouvert}</strong><span className="doux">Ouvert</span></li>}
      {autres.map((s) => <li key={s.id}><div><strong>{s.nom}</strong><details className="oter"><summary>Supprimer</summary><form action={supprimerSaas.bind(null, s.id)} className="pile"><label><input type="checkbox" name="accord" required /> Je veux effacer ce SaaS et son avancement</label><div><button className="bouton clair petit-b">Supprimer</button></div></form></details></div><form action={ouvrirSaas.bind(null, s.id)}><button className="bouton clair petit-b">Ouvrir</button></form></li>)}</ul>
    {ouvert && (f.saas === null || n < f.saas) && <form action={nouveauSaas}><button className="bouton clair">Commencer un autre SaaS</button></form>}
  </section>;
}
