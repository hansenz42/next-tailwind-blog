import Link from '@/components/Link'
import Tag from '@/components/Tag'
import { slug } from 'github-slugger'
import tagData from 'app/tag-data-en.json'
import { genPageMetadata } from 'app/seo'
import { getLocaleConfig } from '@/data/i18n'

const config = getLocaleConfig('en')

export const metadata = genPageMetadata({
  title: config.ui.tags,
  description: config.ui.tagsDescription,
  locale: 'en',
  canonicalPath: '/en/tags',
  alternateZhPath: '/tags',
  alternateEnPath: '/en/tags',
})

export default async function Page() {
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])
  return (
    <div className="flex flex-col items-start justify-start divide-y divide-gray-200 md:mt-24 md:flex-row md:items-center md:justify-center md:space-x-6 md:divide-y-0 dark:divide-gray-700">
      <div className="space-x-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:border-r-2 md:px-6 md:text-6xl md:leading-14 dark:text-gray-100">
          {config.ui.tags}
        </h1>
      </div>
      <div className="flex max-w-lg flex-wrap">
        {tagKeys.length === 0 && config.ui.noTags}
        {sortedTags.map((t) => (
          <div key={t} className="mt-2 mr-5 mb-2">
            <Tag text={t} locale="en" />
            <Link
              href={`/en/tags/${slug(t)}`}
              className="-ml-2 text-sm font-semibold text-gray-600 uppercase dark:text-gray-300"
              aria-label={`View posts tagged ${t}`}
            >
              {` (${tagCounts[t]})`}
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
