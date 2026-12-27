// Manifeste de l'appli installable "Wants" (portee limitee a /wants).
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      name: "Wants avec photos",
      short_name: "Wants",
      description: "Wants CardMarket avec photos",
      start_url: "/wants",
      scope: "/wants",
      display: "standalone",
      background_color: "#0b0b0d",
      theme_color: "#0b0b0d",
      icons: [
        { src: "/wants-icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/wants-icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
