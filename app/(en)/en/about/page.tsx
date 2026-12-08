import { Authors, allAuthors } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import AuthorLayout from '@/layouts/AuthorLayout'
import { coreContent } from 'pliny/utils/contentlayer'
import { genPageMetadata } from 'app/seo'
import { getLocaleConfig } from '@/data/i18n'

const config = getLocaleConfig('en')

export const metadata = genPageMetadata({
  title: config.ui.about,
  locale: 'en',
  canonicalPath: '/en/about',
  alternateZhPath: '/about',
  alternateEnPath: '/en/about',
})

export default function Page() {
  const author = (allAuthors.find((p) => p.slug === 'en') ||
    allAuthors.find((p) => p.slug === 'default')) as Authors
  const mainContent = coreContent(author)

  return (
    <AuthorLayout content={mainContent} locale="en">
      <MDXLayoutRenderer code={author.body.code} />
    </AuthorLayout>
  )
}
