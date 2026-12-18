import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const alt = "Coursera Student Help Center — Zuvy × Dell Aspire Scholar";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const zuvyBuf = await readFile(path.join(process.cwd(), "public", "logos", "zuvy-logo.png"));
  const dellBuf = await readFile(
    path.join(process.cwd(), "public", "logos", "dell-aspire-logo.svg")
  );

  const zuvyDataUri = `data:image/png;base64,${zuvyBuf.toString("base64")}`;
  const dellDataUri = `data:image/svg+xml;base64,${dellBuf.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "linear-gradient(135deg, #f0f7ff 0%, #ffffff 48%, #eef2ff 100%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Co-Branded Logo Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "28px",
              background: "#ffffff",
              border: "2px solid #e2e8f0",
              borderRadius: "24px",
              padding: "20px 34px",
              boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
            }}
          >
            <img
              src={zuvyDataUri}
              alt="Zuvy"
              height={58}
              style={{ objectFit: "contain" }}
            />
            <div
              style={{
                width: "2px",
                height: "48px",
                background: "#cbd5e1",
              }}
            />
            <img
              src={dellDataUri}
              alt="Dell Aspire Scholar"
              height={62}
              style={{ objectFit: "contain" }}
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              background: "#eff6ff",
              border: "2px solid #bfdbfe",
              borderRadius: "999px",
              padding: "10px 22px",
              color: "#0076ce",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            Official Student Help Center
          </div>
        </div>

        {/* Main Title & Subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "20px",
          }}
        >
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            Everything You Need to Know{" "}
            <span style={{ color: "#0076ce", marginLeft: "14px" }}>
              About Coursera.
            </span>
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#475569",
              lineHeight: 1.4,
            }}
          >
            NavGurukul Email Setup · 15 Official DAS Tracks · Zuvy Mentor Dashboard · Direct Student Support
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #e2e8f0",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            {["100% Free Coursera Access", "Step-by-Step Guides", "1-on-1 Mentor Booking"].map(
              (label) => (
                <div
                  key={label}
                  style={{
                    background: "#ffffff",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: "12px",
                    padding: "10px 18px",
                    fontSize: "19px",
                    fontWeight: 600,
                    color: "#1e293b",
                  }}
                >
                  {label}
                </div>
              )
            )}
          </div>
          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#0076ce",
            }}
          >
            coursera-faq-center.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
