import { NextResponse } from "next/server";
import { supabaseServeur } from "@/lib/supabase/serveur";
export async function POST(req: Request) {
  await (await supabaseServeur()).auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/", req.url), 303);
}
