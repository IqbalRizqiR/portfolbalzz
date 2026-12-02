import { ImageResponse } from "next/og";
import { getProjectBySlug, getSiteSettings } from "@/lib/portfolio-data";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getSiteSettings(),
  ]);

  const title = project?.caseStudyTitle || project?.title || settings.brandName;
  const summary = project?.shortSummary || settings.metaDescription;
  const stack = project?.techStack.join(" · ") || "Next.js · Prisma · PostgreSQL";
  const badge = project?.statusBadge || "CASE STUDY";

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
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "26px", fontWeight: 700, color: "#F8FAFC" }}>
            {`${settings.brandName} · Case Study`}
          </span>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: "9999px",
              backgroundColor: "rgba(56, 189, 248, 0.15)",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              color: "#38BDF8",
              fontSize: "18px",
            }}
          >
            {badge}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "54px", fontWeight: 700, lineHeight: 1.12 }}>
            {title}
          </div>
          <div style={{ fontSize: "24px", color: "#94A3B8", lineHeight: 1.45 }}>
            {summary}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#34D399",
          }}
        >
          <span>{stack}</span>
          <span style={{ color: "#64748B" }}>{settings.ownerName}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
