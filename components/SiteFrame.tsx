'use client'

import { usePathname } from 'next/navigation'
import { SearchProvider, SearchConfig } from 'pliny/search'
import Header from './Header'
import Footer from './Footer'
import SectionContainer from './SectionContainer'
import siteMetadata from '@/data/siteMetadata'
import { getLocaleConfig, type Locale } from '@/data/i18n'

export default function SiteFrame({
  children,
  locale = 'zh',
}: {
  children: React.ReactNode
  locale?: Locale
}) {
  const pathname = usePathname()
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <main>{children}</main>

  const localeConfig = getLocaleConfig(locale)
  const basePath = process.env.BASE_PATH || ''
  const searchConfig: SearchConfig = {
    ...(siteMetadata.search as SearchConfig),
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: `${basePath}${localeConfig.searchPath}`,
    },
  }

  return (
    <SectionContainer>
      <SearchProvider searchConfig={searchConfig}>
        <Header locale={locale} />
        <main className="mb-auto">{children}</main>
      </SearchProvider>
      <Footer locale={locale} />
    </SectionContainer>
  )
}
