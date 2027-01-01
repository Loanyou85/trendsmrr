import { origine } from "@/lib/connecteur/origine";
import { ressource } from "@/lib/connecteur/oauth";
export const dynamic = "force-dynamic";
export const GET = () => Response.json(ressource(origine()), { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" } });
