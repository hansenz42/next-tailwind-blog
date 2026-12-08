import Link from 'next/link'
import { slug } from 'github-slugger'
import { getLocaleConfig, type Locale } from '@/data/i18n'

interface Props {
  text: string
  locale?: Locale
}

const Tag = ({ text, locale = 'zh' }: Props) => {
  const { prefix } = getLocaleConfig(locale)
  return (
    <Link
      href={`${prefix}/tags/${slug(text)}`}
      className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 mr-3 text-sm font-medium uppercase"
    >
      {text.split(' ').join('-')}
    </Link>
  )
}

export default Tag
