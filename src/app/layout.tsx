import React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import Script from "next/script"
import NextTopLoader from "nextjs-toploader"
import { config as faConfig } from "@fortawesome/fontawesome-svg-core"
import "@fortawesome/fontawesome-svg-core/styles.css"

import "@/styles/theme.css"

import { getProgramConfig } from "@/lib/program-config"
import { ThemeProvider } from "@/context/theme"
import { PwaUpdatePopup } from "@/components/pwa-update-popup"

faConfig.autoAddCss = false

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
})

const programConfig = getProgramConfig()

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#db6400",
}

export const metadata: Metadata = {
  metadataBase: new URL(programConfig.site.siteUrl),
  title: {
    default: programConfig.site.title,
    template: `%s | ${programConfig.site.title}`,
  },
  description: programConfig.site.description,
  keywords: [
    "gsoc",
    "analysis",
    "organizations",
    "statistics",
    "filter",
    "years",
    "google summer of code",
    "technologies",
    "topics",
    "categories",
    "projects",
  ],
  icons: {
    icon: "/images/favicon.ico",
    apple: "/images/logo.png",
  },
  openGraph: {
    type: "website",
    siteName: programConfig.site.title,
    title: programConfig.site.title,
    description: programConfig.site.description,
    url: `${programConfig.site.siteUrl}/`,
    images: [
      {
        url: `${programConfig.site.siteUrl}/images/screenshot.png`,
        alt: programConfig.site.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: programConfig.site.title,
    description: programConfig.site.description,
    images: [`${programConfig.site.siteUrl}/images/screenshot.png`],
  },
}

const PRE_PAINT_INIT_SCRIPT = `(function() {
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', function() {
        window.__gsocSwControllerChanged = true;
      }, { once: true });
    }
    var stored = localStorage.getItem('gsoc-orgs-theme');
    var theme = (stored === 'dark' || stored === 'light')
      ? stored
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    if (window.location.pathname === '/' && window.location.search) {
      var params = new URLSearchParams(window.location.search);
      if (params.get('filters') || params.get('search')) {
        document.documentElement.setAttribute('data-hydrating-filtered', 'true');
        setTimeout(function() {
          document.documentElement.removeAttribute('data-hydrating-filtered');
        }, 1500);
      }
    }
    document.addEventListener('load', function(e) {
      var el = e.target;
      if (el && el.classList && el.classList.contains('org-logo-img')) {
        el.setAttribute('data-loaded', 'true');
        if (el.parentElement) {
          el.parentElement.setAttribute('data-loaded', 'true');
        }
      }
    }, true);
  } catch (e) {}
})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { gtagId, adClientId } = programConfig.analytics

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_INIT_SCRIPT }} />
        <link
          rel="preconnect"
          href="https://summerofcode.withgoogle.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://lh3.googleusercontent.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <NextTopLoader color="#db6400" showSpinner={false} />
        <ThemeProvider>
          {children}
          <PwaUpdatePopup />
        </ThemeProvider>

        {gtagId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`}
              strategy="afterInteractive"
            />
            <Script id="google-gtag-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gtagId}');`}
            </Script>
          </>
        )}

        {adClientId && (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adClientId}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
          />
        )}
      </body>
    </html>
  )
}
