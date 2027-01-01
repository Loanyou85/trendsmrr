import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { STRATEGIES } from "@/lib/strategies";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/demarrer", "/tarifs", "/strategies", ...STRATEGIES.map((s) => `/strategies/${s.slug}`)].map((p) => ({ url: SITE + p }));
}
