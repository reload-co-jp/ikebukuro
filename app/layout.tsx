import type { Metadata, Viewport } from "next"
import Script from "next/script"
import {
  MobileNav,
  SiteFooter,
  SiteHeader,
  SiteSidebar,
} from "@/components/layout"
import { LinkTracker } from "@/components/link-tracker"
import { jsonLdScript } from "@/lib/json-ld"
import { defaultOgImage, logoPath } from "@/lib/seo"
import {
  absoluteUrl,
  siteDescription,
  siteName,
  siteNameEn,
  siteUrl,
} from "@/lib/site"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName}｜池袋のイベント・コラボ・最新情報`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: siteName }],
    },
  },
  openGraph: {
    siteName,
    locale: "ja_JP",
    type: "website",
    url: "/",
    title: `${siteName}｜池袋のイベント・コラボ・最新情報`,
    description: siteDescription,
    images: [defaultOgImage],
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    // Google Discover shows large card images only with max-image-preview:large.
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
}

const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    url: absoluteUrl("/"),
    name: siteName,
    alternateName: siteNameEn,
    description: siteDescription,
    inLanguage: "ja",
    publisher: { "@id": absoluteUrl("/#organization") },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: siteName,
    alternateName: siteNameEn,
    url: absoluteUrl("/"),
    description: siteDescription,
    publishingPrinciples: absoluteUrl("/about/#editorial-policy"),
    correctionsPolicy: absoluteUrl("/about/#corrections"),
    ethicsPolicy: absoluteUrl("/about/#editorial-policy"),
    parentOrganization: {
      "@type": "Organization",
      name: "株式会社リロード",
      url: "https://reload.co.jp",
    },
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(logoPath),
      width: 512,
      height: 512,
    },
  },
]

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="ja">
    <head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(siteJsonLd) }}
      />
    </head>
    <body>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-85V2GGSHTE"
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-85V2GGSHTE');
        `}
      </Script>
      <Script
        async
        crossOrigin="anonymous"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6542845006087970"
        strategy="afterInteractive"
      />
      <LinkTracker />
      <SiteHeader />
      <MobileNav />
      <div className="site-shell">
        <SiteSidebar />
        <div className="site-content">
          <main className="main">{children}</main>
          <SiteFooter />
        </div>
      </div>
    </body>
  </html>
)

export default RootLayout
