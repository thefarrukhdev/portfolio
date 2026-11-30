import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Projects — Farrukh Jumayev";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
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

      {/* Top brand */}
      <div
        style={{
          display: "flex",
          padding: "48px 72px 0 72px",
        }}
      >
        <span style={{ fontSize: "20px", fontWeight: 700, color: "#111111" }}>
          Farrukh Jumayev
        </span>
      </div>

      {/* Main */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "0 72px",
          justifyContent: "center",
          gap: "20px",
        }}
      >
        <div style={{ fontSize: "18px", color: "#1e90ff", fontWeight: 600 }}>
          PORTFOLIO
        </div>
        <div
          style={{
            fontSize: "80px",
            fontWeight: 800,
            color: "#111111",
            letterSpacing: "-3px",
            lineHeight: 1,
          }}
        >
          Projects
        </div>
        <div style={{ fontSize: "24px", color: "#666666", maxWidth: "600px" }}>
          A collection of real-world apps, platforms, and products built with
          modern web technologies.
        </div>
      </div>

      {/* Bottom */}
      <div
        style={{
          display: "flex",
          padding: "0 72px 40px 72px",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: "16px", color: "#999999" }}>
          thefarrukhdev.vercel.app/projects
        </span>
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
    { ...size }
  );
}
