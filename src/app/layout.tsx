import type { Metadata } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { getSiteSettings } from "@/lib/portfolio-data";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = settings.canonicalBaseUrl || "https://balzz.dev";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.metaTitle,
      template: settings.metaTitleTemplate || "%s | balzz.dev",
    },
    description: settings.metaDescription,
    keywords: settings.metaKeywords,
    authors: [{ name: settings.ownerName, url: baseUrl }],
    openGraph: {
      type: "website",
      locale: "en_US",
      url: baseUrl,
      siteName: settings.brandName,
      title: settings.metaTitle,
      description: settings.metaDescription,
      ...(settings.ogImageUrl ? { images: [{ url: settings.ogImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: settings.metaTitle,
      description: settings.metaDescription,
      ...(settings.twitterHandle ? { creator: settings.twitterHandle } : {}),
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#0B0E14] text-[#F8FAFC] antialiased selection:bg-[#38BDF8]/30 selection:text-[#F8FAFC]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
