"use client";
export default function Erreur({ reset }: { reset: () => void }) { return <main className="cadre section article"><h1>Quelque chose n&apos;a pas marché</h1><p>Tes données sont intactes. Réessaie dans un instant.</p><div><button className="bouton" onClick={reset}>Réessayer</button></div></main>; }
