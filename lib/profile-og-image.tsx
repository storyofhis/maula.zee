import { ImageResponse } from "next/og";

export const alt = "Maula Izza Azizi — Online Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** satori (the renderer behind next/og) reads woff2 directly, so no need
    to trick Google Fonts into serving an older format. */
async function loadGoogleFont(font: string, weight: number, text: string) {
  const css = await (
    await fetch(`https://fonts.googleapis.com/css2?family=${font}:wght@${weight}&text=${encodeURIComponent(text)}`)
  ).text();
  const match = css.match(/src: url\(([^)]+)\) format\('(\w+)'\)/);
  if (!match) throw new Error(`Could not resolve a font file for ${font} ${weight}`);
  const res = await fetch(match[1]);
  return res.arrayBuffer();
}

export async function generateProfileOgImage() {
  const name = "Maula Izza Azizi";
  const badge = "Online Portfolio";

  const [nameFont, badgeFont] = await Promise.all([
    loadGoogleFont("Inter", 700, name),
    loadGoogleFont("Inter", 500, badge),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background:
            "radial-gradient(ellipse 60% 55% at 78% 35%, rgba(91,91,214,0.22), transparent 70%), #0E0E0F",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            alignItems: "center",
            padding: "12px 26px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.14)",
            background: "rgba(255,255,255,0.05)",
            color: "rgba(250,250,249,0.78)",
            fontSize: 26,
            fontFamily: "Inter",
            fontWeight: 500,
            marginBottom: 40,
          }}
        >
          {badge}
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 760,
            fontSize: 108,
            fontWeight: 700,
            color: "#FAFAF9",
            fontFamily: "Inter",
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
          }}
        >
          {name}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: nameFont, weight: 700, style: "normal" },
        { name: "Inter", data: badgeFont, weight: 500, style: "normal" },
      ],
    }
  );
}
