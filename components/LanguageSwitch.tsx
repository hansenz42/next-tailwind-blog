'use client'

import { usePathname } from 'next/navigation'
import Link from './Link'
import bilingualSlugs from 'app/bilingual-slugs.json'
import { getLocaleConfig, type Locale } from '@/data/i18n'

const bilingualSet = new Set<string>(bilingualSlugs as string[])

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}

function getSwitchTarget(pathname: string, locale: Locale): string {
  const clean = normalizePathname(pathname)

  if (locale === 'zh') {
    if (clean === '/') return '/en'
    if (clean === '/blog' || clean.startsWith('/blog/page/')) return '/en/blog'
    if (clean.startsWith('/blog/')) {
      const slug = decodeURI(clean.slice('/blog/'.length))
      return bilingualSet.has(slug) ? `/en/blog/${slug}` : '/en/blog'
    }
    if (clean === '/tags' || clean.startsWith('/tags/')) return '/en/tags'
    if (clean === '/projects') return '/en/projects'
    if (clean === '/about') return '/en/about'
    return '/en'
  }

  // locale === 'en'
  if (clean === '/en') return '/'
  if (clean === '/en/blog' || clean.startsWith('/en/blog/page/')) return '/blog'
  if (clean.startsWith('/en/blog/')) {
    const slug = decodeURI(clean.slice('/en/blog/'.length))
    return bilingualSet.has(slug) ? `/blog/${slug}` : '/blog'
  }
  if (clean === '/en/tags' || clean.startsWith('/en/tags/')) return '/tags'
  if (clean === '/en/projects') return '/projects'
  if (clean === '/en/about') return '/about'
  return '/'
}

export default function LanguageSwitch({
  locale,
  className = '',
  onClick,
}: {
  locale: Locale
  className?: string
  onClick?: () => void
}) {
  const pathname = usePathname() || (locale === 'en' ? '/en' : '/')
  const config = getLocaleConfig(locale)
  const targetHref = getSwitchTarget(pathname, locale)

  return (
    <Link
      href={targetHref}
      aria-label={config.ui.switchLangLabel}
      title={config.ui.switchLangLabel}
      onClick={onClick}
      className={
        className ||
        'hover:border-primary-500 hover:text-primary-500 dark:hover:border-primary-400 dark:hover:text-primary-400 rounded-md border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 transition-colors dark:border-gray-700 dark:text-gray-200'
      }
    >
      {config.ui.switchLangShort}
    </Link>
  )
}
