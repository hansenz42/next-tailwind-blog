import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { getFullUrl, getLocaleConfig, type Locale } from '@/data/i18n'

interface PageSEOProps {
  title: string
  description?: string
  image?: string
  locale?: Locale
  canonicalPath?: string
  alternateZhPath?: string
  alternateEnPath?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any
}

export function genPageMetadata({
  title,
  description,
  image,
  locale = 'zh',
  canonicalPath,
  alternateZhPath,
  alternateEnPath,
  alternates,
  ...rest
}: PageSEOProps): Metadata {
  const config = getLocaleConfig(locale)
  const desc = description || config.description
  const languages: Record<string, string> = {}

  if (alternateZhPath) {
    languages['zh-CN'] = getFullUrl(alternateZhPath)
    languages['x-default'] = getFullUrl(alternateZhPath)
  }
  if (alternateEnPath) {
    languages['en'] = getFullUrl(alternateEnPath)
    if (!languages['x-default']) {
      languages['x-default'] = getFullUrl(alternateEnPath)
    }
  }

  return {
    title,
    description: desc,
    alternates: {
      ...(canonicalPath ? { canonical: getFullUrl(canonicalPath) } : { canonical: './' }),
      ...(Object.keys(languages).length > 0 ? { languages } : {}),
      ...alternates,
    },
    openGraph: {
      title: `${title} | ${config.title}`,
      description: desc,
      url: canonicalPath ? getFullUrl(canonicalPath) : './',
      siteName: config.title,
      images: image ? [image] : [siteMetadata.socialBanner],
      locale: config.ogLocale,
      type: 'website',
    },
    twitter: {
      title: `${title} | ${config.title}`,
      description: desc,
      card: 'summary_large_image',
      images: image ? [image] : [siteMetadata.socialBanner],
    },
    ...rest,
  }
}
