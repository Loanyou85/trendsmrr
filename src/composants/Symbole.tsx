/** Le T de TrendsMRR, redessiné d'après le logo fourni. L'icône de l'onglet (src/app/icon.svg) reprend le même tracé. */
export function Symbole({ taille = 30 }: { taille?: number }) {
  return (
    <svg width={taille * 1.215} height={taille} viewBox="368.5 404.5 548 451" aria-hidden="true">
      <defs>
        <radialGradient id="t-pied" gradientUnits="userSpaceOnUse" cx="500" cy="735" r="290"><stop stopColor="#efefef" /><stop offset=".45" stopColor="#bdbdbd" /><stop offset=".75" stopColor="#858585" /><stop offset="1" stopColor="#3c3c3c" /></radialGradient>
      </defs>
      <path d="M559 524H709.5L628 855H473L528 645Z" fill="url(#t-pied)" />
      <path d="M443 405H916.5L860 512Q853 525 838 525H709C628 529 566 573 528 645L559 525H369L426 415Q431 405 443 405Z" fill="#fff" />
    </svg>
  );
}
