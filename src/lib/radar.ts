import "server-only";
export type Lancement = { id: string; titre: string; url: string; points: number; commentaires: number; vitesse: number };

/** Lancements « Show HN » des sept derniers jours, classés par points gagnés par heure. null si la source ne répond pas. */
export async function lancements(): Promise<Lancement[] | null> {
  // Arrondi à l'heure pour que l'adresse, donc le cache, ne change qu'une fois par heure.
  const depuis = Math.floor(Date.now() / 3_600_000) * 3600 - 7 * 86400;
  try {
    const r = await fetch(`https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=created_at_i>${depuis},points>4&hitsPerPage=200`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(String(r.status));
    const { hits } = await r.json() as { hits: { objectID: string; title: string; points: number; num_comments: number | null; created_at_i: number }[] };
    return hits.map((h) => ({
      id: h.objectID, titre: h.title.replace(/^Show HN:\s*/i, ""), url: `https://news.ycombinator.com/item?id=${h.objectID}`,
      points: h.points, commentaires: h.num_comments ?? 0, vitesse: h.points / Math.max(2, (Date.now() / 1000 - h.created_at_i) / 3600),
    })).sort((a, b) => b.vitesse - a.vitesse).slice(0, 40);
  } catch (e) { console.error("radar", e); return null; }
}
