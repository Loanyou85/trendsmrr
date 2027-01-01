import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  // Les anciennes adresses sont dans des vidéos déjà publiées.
  async redirects() {
    return [{ source: "/diagnostic", destination: "/brancher", permanent: false }, { source: "/demarrer", destination: "/brancher", permanent: false }, ...["idees", "prompt", "paliers", "prix", "chiffres"].map((x) => ({ source: `/app/${x}`, destination: "/app", permanent: false }))];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
};
export default config;
