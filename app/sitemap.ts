import { MetadataRoute } from 'next'
import { allBlogs } from 'contentlayer/generated'
import { getFullUrl } from '@/data/i18n'
import { findCounterpartPost } from '@/lib/posts'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const today = new Date().toISOString().split('T')[0]

  const publishedBlogs = allBlogs.filter((post) => !post.draft)
  const blogRoutes: MetadataRoute.Sitemap = publishedBlogs.map((post) => {
    const url = getFullUrl(`/${post.path}`)
    const counterpart = findCounterpartPost(post)
    const languages: Record<string, string> = {}

    if (post.lang === 'zh') {
      languages['zh-CN'] = url
      if (counterpart) {
        languages['en'] = getFullUrl(`/${counterpart.path}`)
      }
    } else {
      languages['en'] = url
      if (counterpart) {
        languages['zh-CN'] = getFullUrl(`/${counterpart.path}`)
      }
    }

    return {
      url,
      lastModified: post.lastmod || post.date,
      ...(Object.keys(languages).length > 1 ? { alternates: { languages } } : {}),
    }
  })

  const staticPairs = [
    { zh: '/', en: '/en' },
    { zh: '/blog', en: '/en/blog' },
    { zh: '/tags', en: '/en/tags' },
    { zh: '/projects', en: '/en/projects' },
    { zh: '/about', en: '/en/about' },
    { zh: '/privacy', en: '/en/privacy' },
    { zh: '/terms', en: '/en/terms' },
  ]

  const staticRoutes: MetadataRoute.Sitemap = staticPairs.flatMap(({ zh, en }) => {
    const languages = {
      'zh-CN': getFullUrl(zh),
      en: getFullUrl(en),
    }
    return [
      {
        url: getFullUrl(zh),
        lastModified: today,
        alternates: { languages },
      },
      {
        url: getFullUrl(en),
        lastModified: today,
        alternates: { languages },
      },
    ]
  })

  return [...staticRoutes, ...blogRoutes]
}
