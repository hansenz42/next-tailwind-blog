import siteMetadata from '@/data/siteMetadata'
import { getLocaleConfig, type Locale } from '@/data/i18n'
import Link from './Link'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import SearchButton from './SearchButton'
import LanguageSwitch from './LanguageSwitch'

const Header = ({ locale = 'zh' }: { locale?: Locale }) => {
  const config = getLocaleConfig(locale)
  let headerClass = 'flex items-center w-full bg-white dark:bg-gray-950 justify-between py-10'
  if (siteMetadata.stickyNav) {
    headerClass += ' sticky top-0 z-50'
  }

  const homeHref = config.prefix || '/'

  return (
    <header className={headerClass}>
      <Link href={homeHref} aria-label={config.headerTitle}>
        <div className="flex items-center justify-between">
          <div className="items-center text-2xl font-semibold sm:flex">{config.headerTitle}</div>
        </div>
      </Link>
      <div className="flex items-center space-x-4 leading-5 sm:-mr-6 sm:space-x-6">
        <div className="no-scrollbar hidden max-w-full items-center gap-x-4 overflow-x-auto sm:flex md:max-w-full lg:max-w-full">
          {config.navLinks
            .filter((link) => link.href !== homeHref)
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-primary-500 dark:hover:text-primary-400 m-1 font-medium text-gray-900 dark:text-gray-100"
              >
                {link.title}
              </Link>
            ))}
        </div>
        <SearchButton />
        <LanguageSwitch locale={locale} />
        <ThemeSwitch />
        <MobileNav locale={locale} />
      </div>
    </header>
  )
}

export default Header
