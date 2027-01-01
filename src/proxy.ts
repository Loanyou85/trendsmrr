import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_CLE, SUPABASE_URL } from "@/lib/supabase/config";

/** Rafraîchit la session avant les pages qui en dépendent. */
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  if (!req.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return res;
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_CLE, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (liste) => {
        liste.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        liste.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return res;
}
export const config = { matcher: ["/app/:path*", "/admin/:path*", "/connexion", "/strategies/:path*", "/radar", "/tarifs", "/oauth/autoriser", "/api/coach"] };
