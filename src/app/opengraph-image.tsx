import { ImageResponse } from "next/og";
import { getSiteSettings } from "@/lib/portfolio-data";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const settings = await getSiteSettings();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B0E14",
          color: "#F8FAFC",
          padding: "64px",
          fontFamily: "sans-serif",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 700,
              color: "#F8FAFC",
            }}
          >
            {settings.brandName}
          </div>
          <div
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "9999px",
              backgroundColor: "#38BDF8",
            }}
          />
          <div
            style={{
              marginLeft: "auto",
              padding: "8px 18px",
              borderRadius: "9999px",
              backgroundColor: "rgba(52, 211, 153, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              color: "#34D399",
              fontSize: "18px",
            }}
          >
            {settings.openToWork ? settings.availabilityLabel : "Portfolio"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            {settings.heroHeadline}
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#94A3B8",
              lineHeight: 1.45,
              display: "flex",
            }}
          >
            {`${settings.ownerName} · ${settings.roleTitle} · ${settings.location}`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#38BDF8",
          }}
        >
          <span>Next.js · Laravel Octane · PostgreSQL · AWS · Terraform</span>
          <span style={{ color: "#64748B" }}>{settings.canonicalBaseUrl}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
