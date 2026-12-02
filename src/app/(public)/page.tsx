import { getHomeData } from "@/lib/portfolio-data";
import { PortfolioHomeClient } from "@/components/public/portfolio-home-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomeData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.settings.ownerName,
    url: data.settings.canonicalBaseUrl,
    email: data.settings.email,
    jobTitle: data.settings.roleTitle,
    sameAs: [data.settings.githubUrl, data.settings.linkedinUrl].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PortfolioHomeClient data={data} />
    </>
  );
}
