import 'css/tailwind.css'
import 'pliny/search/algolia.css'
import 'remark-github-blockquote-alert/alert.css'

import { Space_Grotesk } from 'next/font/google'
import { Analytics, AnalyticsConfig } from 'pliny/analytics'
import { Metadata } from 'next'
import SiteFrame from '@/components/SiteFrame'
import siteMetadata from '@/data/siteMetadata'
import { getFullUrl, getLocaleConfig, type Locale } from '@/data/i18n'
import { ThemeProviders } from '../app/theme-providers'

const space_grotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

export function buildRootMetadata(locale: Locale): Metadata {
  const config = getLocaleConfig(locale)
  const canonicalUrl = getFullUrl(config.prefix || '/')

  return {
    metadataBase: new URL(siteMetadata.siteUrl),
    title: {
      default: config.title,
      template: `%s | ${config.title}`,
    },
    description: config.description,
    authors: [{ name: config.author, url: canonicalUrl }],
    creator: config.author,
    ...(siteMetadata.googleSiteVerification
      ? {
          verification: {
            google: siteMetadata.googleSiteVerification,
          },
        }
      : {}),
    openGraph: {
      title: config.title,
      description: config.description,
      url: canonicalUrl,
      siteName: config.title,
      images: [siteMetadata.socialBanner],
      locale: config.ogLocale,
      alternateLocale: [locale === 'en' ? 'zh_CN' : 'en_US'],
      type: 'website',
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'zh-CN': getFullUrl('/'),
        en: getFullUrl('/en'),
        'x-default': getFullUrl('/'),
      },
      types: {
        'application/rss+xml': getFullUrl(config.rssPath),
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    twitter: {
      title: config.title,
      description: config.description,
      card: 'summary_large_image',
      images: [siteMetadata.socialBanner],
    },
  }
}

export default function LocaleRootLayout({
  children,
  locale,
}: {
  children: React.ReactNode
  locale: Locale
}) {
  const basePath = process.env.BASE_PATH || ''
  const config = getLocaleConfig(locale)

  return (
    <html
      lang={config.htmlLang}
      className={`${space_grotesk.variable} dark scroll-smooth`}
      suppressHydrationWarning
    >
      <link
        rel="apple-touch-icon"
        sizes="76x76"
        href={`${basePath}/static/favicons/apple-touch-icon.png`}
      />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href={`${basePath}/static/favicons/favicon-32x32.png`}
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
        href={`${basePath}/static/favicons/favicon-16x16.png`}
      />
      <link rel="manifest" href={`${basePath}/static/favicons/site.webmanifest`} />
      <link
        rel="mask-icon"
        href={`${basePath}/static/favicons/safari-pinned-tab.svg`}
        color="#5bbad5"
      />
      <meta name="msapplication-TileColor" content="#000000" />
      <meta name="theme-color" content="#030712" />
      <link rel="alternate" type="application/rss+xml" href={`${basePath}${config.rssPath}`} />
      <body className="bg-gray-950 pl-[calc(100vw-100%)] text-white antialiased">
        <ThemeProviders>
          <Analytics analyticsConfig={siteMetadata.analytics as AnalyticsConfig} />
          <SiteFrame locale={locale}>{children}</SiteFrame>
        </ThemeProviders>
      </body>
    </html>
  )
}
