import { Authors, allAuthors } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import AuthorLayout from '@/layouts/AuthorLayout'
import { coreContent } from 'pliny/utils/contentlayer'
import { genPageMetadata } from 'app/seo'
import { getLocaleConfig } from '@/data/i18n'

const config = getLocaleConfig('zh')

export const metadata = genPageMetadata({
  title: config.ui.about,
  locale: 'zh',
  canonicalPath: '/about',
  alternateZhPath: '/about',
  alternateEnPath: '/en/about',
})

export default function Page() {
  const author = allAuthors.find((p) => p.slug === 'default') as Authors
  const mainContent = coreContent(author)

  return (
    <AuthorLayout content={mainContent} locale="zh">
      <MDXLayoutRenderer code={author.body.code} />
    </AuthorLayout>
  )
}
