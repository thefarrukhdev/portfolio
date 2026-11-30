import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Farrukh Jumayev — Full Stack Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      {/* Left blue accent bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "8px",
          height: "630px",
          backgroundColor: "#1e90ff",
        }}
      />

      {/* Top brand bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "48px 72px 0 72px",
        }}
      >
        <span
          style={{
            fontSize: "20px",
            fontWeight: 700,
            color: "#111111",
            letterSpacing: "-0.3px",
          }}
        >
          thefarrukhdev.vercel.app
        </span>
      </div>

      {/* Main content */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          flex: 1,
          padding: "0 72px",
          gap: "64px",
        }}
      >
        {/* Text block */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            gap: "16px",
          }}
        >
          <div
            style={{
              fontSize: "72px",
              fontWeight: 800,
              color: "#111111",
              lineHeight: 1.05,
              letterSpacing: "-2px",
            }}
          >
            Farrukh Jumayev
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 400,
              color: "#1e90ff",
              letterSpacing: "-0.3px",
            }}
          >
            Full Stack Software Engineer
          </div>
          <div
            style={{
              fontSize: "20px",
              color: "#555555",
              lineHeight: 1.5,
              marginTop: "8px",
              maxWidth: "580px",
            }}
          >
            Building fast, reliable software and scalable web systems.
          </div>

          {/* Tech tags */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              gap: "10px",
              marginTop: "16px",
              flexWrap: "wrap",
            }}
          >
            {[
              "Next.js 16",
              "TypeScript",
              "Node.js",
              "NestJS",
              "PostgreSQL",
            ].map((tag) => (
              <div
                key={tag}
                style={{
                  padding: "6px 16px",
                  backgroundColor: "#f0f0f0",
                  borderRadius: "999px",
                  fontSize: "15px",
                  color: "#333333",
                  fontWeight: 500,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>

        {/* Portrait */}
        <div
          style={{
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            overflow: "hidden",
            border: "4px solid #1e90ff",
            flexShrink: 0,
            display: "flex",
          }}
        >
          {/* <img> is intentional inside ImageResponse — Next.js Image not supported here */}
          { }
          <img
            src="https://thefarrukhdev.vercel.app/farrukh.webp"
            width={200}
            height={200}
            style={{ objectFit: "cover" }}
            alt="Farrukh Jumayev"
          />
        </div>
      </div>

      {/* Bottom bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 72px 40px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "row", gap: "24px" }}>
          {["GitHub", "LinkedIn", "Telegram"].map((s) => (
            <span key={s} style={{ fontSize: "16px", color: "#999999" }}>
              {s}
            </span>
          ))}
        </div>
        <div
          style={{
            width: "40px",
            height: "40px",
            backgroundColor: "#1e90ff",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ color: "#ffffff", fontSize: "20px", fontWeight: 800 }}>
            F
          </span>
        </div>
      </div>
    </div>,
    {
      ...size,
    }
  );
}
