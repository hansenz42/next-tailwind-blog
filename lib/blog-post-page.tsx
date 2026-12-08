import 'css/prism.css'
import 'katex/dist/katex.css'

import { components } from '@/components/MDXComponents'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { sortPosts, coreContent, allCoreContent } from 'pliny/utils/contentlayer'
import { allAuthors } from 'contentlayer/generated'
import type { Authors } from 'contentlayer/generated'
import PostSimple from '@/layouts/PostSimple'
import PostLayout from '@/layouts/PostLayout'
import PostBanner from '@/layouts/PostBanner'
import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { getFullUrl, getLocaleConfig, type Locale } from '@/data/i18n'
import { findCounterpartPost, findPostByLocaleAndSlug, getPostsByLocale } from '@/lib/posts'
import { notFound } from 'next/navigation'

const defaultLayout = 'PostLayout'
const layouts = {
  PostSimple,
  PostLayout,
  PostBanner,
}

export async function generateLocalizedPostMetadata(
  locale: Locale,
  slugSegments: string[]
): Promise<Metadata | undefined> {
  const canonicalSlug = decodeURI(slugSegments.join('/'))
  const post = findPostByLocaleAndSlug(locale, canonicalSlug)
  if (!post) return

  const config = getLocaleConfig(locale)
  const defaultAuthorSlug = locale === 'en' ? 'en' : 'default'
  const authorList = post.authors || [defaultAuthorSlug]
  const authorDetails = authorList.map((author) => {
    const authorResults =
      allAuthors.find((p) => p.slug === author) || allAuthors.find((p) => p.slug === 'default')
    return coreContent(authorResults as Authors)
  })

  const publishedAt = new Date(post.date).toISOString()
  const modifiedAt = new Date(post.lastmod || post.date).toISOString()
  const authors = authorDetails.map((author) => author.name)
  let imageList = [siteMetadata.socialBanner]
  if (post.images) {
    imageList = typeof post.images === 'string' ? [post.images] : post.images
  }
  const ogImages = imageList.map((img) => ({
    url: img && img.includes('http') ? img : siteMetadata.siteUrl + img,
  }))

  const canonicalUrl = getFullUrl(`/${post.path}`)
  const counterpart = findCounterpartPost(post)
  const languages: Record<string, string> = {}

  if (locale === 'zh') {
    languages['zh-CN'] = canonicalUrl
    languages['x-default'] = canonicalUrl
    if (counterpart) {
      languages['en'] = getFullUrl(`/${counterpart.path}`)
    }
  } else {
    languages['en'] = canonicalUrl
    if (counterpart) {
      languages['zh-CN'] = getFullUrl(`/${counterpart.path}`)
      languages['x-default'] = getFullUrl(`/${counterpart.path}`)
    } else {
      languages['x-default'] = canonicalUrl
    }
  }

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: post.canonicalUrl || canonicalUrl,
      languages,
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      siteName: config.title,
      locale: config.ogLocale,
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: canonicalUrl,
      images: ogImages,
      authors: authors.length > 0 ? authors : [config.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: imageList,
    },
  }
}

export function getLocalizedPostStaticParams(locale: Locale) {
  return getPostsByLocale(locale).map((p) => ({
    slug: p.canonicalSlug.split('/').map((name) => decodeURI(name)),
  }))
}

export async function renderLocalizedPostPage(locale: Locale, slugSegments: string[]) {
  const canonicalSlug = decodeURI(slugSegments.join('/'))
  const localePosts = getPostsByLocale(locale)
  const sortedCoreContents = allCoreContent(sortPosts(localePosts))
  const postIndex = sortedCoreContents.findIndex((p) => p.canonicalSlug === canonicalSlug)
  if (postIndex === -1) {
    return notFound()
  }

  const prev = sortedCoreContents[postIndex + 1]
  const next = sortedCoreContents[postIndex - 1]
  const post = findPostByLocaleAndSlug(locale, canonicalSlug)
  if (!post) {
    return notFound()
  }

  const defaultAuthorSlug = locale === 'en' ? 'en' : 'default'
  const authorList = post.authors || [defaultAuthorSlug]
  const authorDetails = authorList.map((author) => {
    const authorResults =
      allAuthors.find((p) => p.slug === author) || allAuthors.find((p) => p.slug === 'default')
    return coreContent(authorResults as Authors)
  })
  const mainContent = coreContent(post)
  const jsonLd = {
    ...post.structuredData,
    author: authorDetails.map((author) => ({
      '@type': 'Person',
      name: author.name,
    })),
  }

  const counterpart = findCounterpartPost(post)
  const alternateHref = counterpart ? `/${counterpart.path}` : undefined
  const Layout = layouts[post.layout || defaultLayout]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Layout
        content={mainContent}
        authorDetails={authorDetails}
        next={next}
        prev={prev}
        locale={locale}
        alternateHref={alternateHref}
      >
        <MDXLayoutRenderer code={post.body.code} components={components} toc={post.toc} />
      </Layout>
    </>
  )
}
