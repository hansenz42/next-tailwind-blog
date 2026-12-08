import { allBlogs, type Blog } from 'contentlayer/generated'
import type { Locale } from '@/data/i18n'

export function getPostsByLocale(locale: Locale): Blog[] {
  return allBlogs.filter((post) => post.lang === locale)
}

export function findPostByLocaleAndSlug(locale: Locale, canonicalSlug: string): Blog | undefined {
  return allBlogs.find((post) => post.lang === locale && post.canonicalSlug === canonicalSlug)
}

export function findCounterpartPost(post: Blog): Blog | undefined {
  const otherLocale: Locale = post.lang === 'en' ? 'zh' : 'en'
  return allBlogs.find(
    (candidate) =>
      candidate.lang === otherLocale &&
      candidate.canonicalSlug === post.canonicalSlug &&
      candidate.draft !== true
  )
}
