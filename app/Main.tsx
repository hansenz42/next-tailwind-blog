import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import { getFullUrl, getLocaleConfig, type Locale } from '@/data/i18n'
import { formatDate } from 'pliny/utils/formatDate'
import Image from '@/components/Image'
import NewsletterForm from 'pliny/ui/NewsletterForm'
import { allAuthors, Authors, type Blog } from 'contentlayer/generated'
import { coreContent, type CoreContent } from 'pliny/utils/contentlayer'

const MAX_DISPLAY = 5

export default function Home({
  posts,
  locale = 'zh',
}: {
  posts: CoreContent<Blog>[]
  locale?: Locale
}) {
  const config = getLocaleConfig(locale)
  const authorSlug = locale === 'en' ? 'en' : 'default'
  const author = (allAuthors.find((p) => p.slug === authorSlug) ||
    allAuthors.find((p) => p.slug === 'default')) as Authors
  const mainContent = coreContent(author)
  const siteHomeUrl = getFullUrl(config.prefix || '/')
  const sameAs = [siteMetadata.github, locale === 'zh' ? siteMetadata.zhihu : null].filter(Boolean)
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: config.title,
    description: config.description,
    url: siteHomeUrl,
    inLanguage: config.htmlLang,
    author: {
      '@type': 'Person',
      name: config.author,
      url: getFullUrl(`${config.prefix}/about`),
      sameAs,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <div className="my-20 space-y-2 pt-6 md:space-y-5">
        <div className="space-y-2 xl:grid xl:grid-cols-4 xl:items-center xl:space-y-0">
          <div className="mx-auto max-w-3xl space-y-4 text-center xl:col-span-4">
            <div className="mx-auto">
              <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-gray-200 dark:border-gray-700">
                <Image
                  src="/static/images/avatar.png"
                  alt={mainContent.name}
                  width={92}
                  height={92}
                  className="object-cover"
                />
              </div>
            </div>
            <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 dark:text-gray-100">
              {locale === 'en' ? `Hi, I am ${mainContent.name}` : `你好，我是 ${mainContent.name}`}
            </h1>
            <p className="prose mx-auto text-lg text-gray-600 dark:text-gray-400">
              {config.heroSubtitle}
            </p>
          </div>
        </div>
      </div>
      <div className="my-4 border-t border-gray-200 dark:border-gray-700"></div>
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {!posts.length && config.ui.noPosts}
          {posts.slice(0, MAX_DISPLAY).map((post) => {
            const { path, date, title, summary, tags } = post
            return (
              <li key={path} className="py-12">
                <article>
                  <div className="space-y-2 xl:grid xl:grid-cols-4 xl:items-baseline xl:space-y-0">
                    <dl>
                      <dt className="sr-only">{config.ui.publishedOn}</dt>
                      <dd className="text-base leading-6 font-medium text-gray-500 dark:text-gray-400">
                        <time dateTime={date}>{formatDate(date, config.dateLocale)}</time>
                      </dd>
                    </dl>
                    <div className="space-y-5 xl:col-span-3">
                      <div className="space-y-6">
                        <div>
                          <h2 className="text-2xl leading-8 font-bold tracking-tight">
                            <Link href={`/${path}`} className="text-gray-900 dark:text-gray-100">
                              {title}
                            </Link>
                          </h2>
                          <div className="flex flex-wrap">
                            {tags.map((tag) => (
                              <Tag key={tag} text={tag} locale={locale} />
                            ))}
                          </div>
                        </div>
                        <div className="prose max-w-none text-gray-500 dark:text-gray-400">
                          {summary}
                        </div>
                      </div>
                      <div className="text-base leading-6 font-medium">
                        <Link
                          href={`/${path}`}
                          className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
                          aria-label={`${config.ui.readMore}: "${title}"`}
                        >
                          {config.ui.readMore} &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
      {posts.length > MAX_DISPLAY && (
        <div className="flex justify-end text-base leading-6 font-medium">
          <Link
            href={`${config.prefix}/blog`}
            className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
            aria-label={config.ui.allPosts}
          >
            {config.ui.allPosts} &rarr;
          </Link>
        </div>
      )}
      {siteMetadata.newsletter?.provider && (
        <div className="flex items-center justify-center pt-4">
          <NewsletterForm />
        </div>
      )}
    </>
  )
}
