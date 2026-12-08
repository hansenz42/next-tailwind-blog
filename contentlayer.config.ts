import { defineDocumentType, ComputedFields, makeSource } from 'contentlayer2/source-files'
import { writeFileSync } from 'fs'
import readingTime from 'reading-time'
import { slug } from 'github-slugger'
import path from 'path'
import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic'
// Remark packages
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { remarkAlert } from 'remark-github-blockquote-alert'
import {
  remarkExtractFrontmatter,
  remarkCodeTitles,
  remarkImgToJsx,
  extractTocHeadings,
} from 'pliny/mdx-plugins/index.js'
// Rehype packages
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeKatex from 'rehype-katex'
import rehypeKatexNoTranslate from 'rehype-katex-notranslate'
import rehypeCitation from 'rehype-citation'
import rehypePrismPlus from 'rehype-prism-plus'
import rehypePresetMinify from 'rehype-preset-minify'
import siteMetadata from './data/siteMetadata'
import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer.js'
import prettier from 'prettier'

const root = process.cwd()
const isProduction = process.env.NODE_ENV === 'production'

// heroicon mini link
const icon = fromHtmlIsomorphic(
  `
  <span class="content-header-link">
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 linkicon">
  <path d="M12.232 4.232a2.5 2.5 0 0 1 3.536 3.536l-1.225 1.224a.75.75 0 0 0 1.061 1.06l1.224-1.224a4 4 0 0 0-5.656-5.656l-3 3a4 4 0 0 0 .225 5.865.75.75 0 0 0 .977-1.138 2.5 2.5 0 0 1-.142-3.667l3-3Z" />
  <path d="M11.603 7.963a.75.75 0 0 0-.977 1.138 2.5 2.5 0 0 1 .142 3.667l-3 3a2.5 2.5 0 0 1-3.536-3.536l1.225-1.224a.75.75 0 0 0-1.061-1.06l-1.224 1.224a4 4 0 1 0 5.656 5.656l3-3a4 4 0 0 0-.225-5.865Z" />
  </svg>
  </span>
`,
  { fragment: true }
)

const getRawSlug = (doc) => doc._raw.flattenedPath.replace(/^.+?(\/)/, '')

const getPostLang = (doc): 'zh' | 'en' => {
  if (doc.language === 'en' || doc.language === 'zh') return doc.language
  const rawSlug = getRawSlug(doc)
  return rawSlug.endsWith('-eng') ? 'en' : 'zh'
}

const getCanonicalSlug = (doc) => {
  const rawSlug = getRawSlug(doc)
  return getPostLang(doc) === 'en' ? rawSlug.replace(/-eng$/, '') : rawSlug
}

const getFirstImageFromBody = (raw: string): string | null => {
  const mdMatch = raw.match(/!\[[^\]]*\]\((\/static\/[^)\s]+)\)/)
  if (mdMatch) return mdMatch[1]
  const jsxMatch = raw.match(/src=["'](\/static\/[^"']+)["']/)
  if (jsxMatch) return jsxMatch[1]
  return null
}

const toAbsoluteUrl = (siteUrl: string, target: string): string => {
  if (!target) return siteUrl
  if (target.startsWith('http://') || target.startsWith('https://')) return target
  const base = siteUrl.replace(/\/$/, '')
  const clean = target.startsWith('/') ? target : `/${target}`
  return `${base}${clean}`
}

const computedFields: ComputedFields = {
  readingTime: { type: 'json', resolve: (doc) => readingTime(doc.body.raw) },
  slug: {
    type: 'string',
    resolve: (doc) => getRawSlug(doc),
  },
  path: {
    type: 'string',
    resolve: (doc) => doc._raw.flattenedPath,
  },
  filePath: {
    type: 'string',
    resolve: (doc) => doc._raw.sourceFilePath,
  },
  toc: { type: 'json', resolve: (doc) => extractTocHeadings(doc.body.raw) },
}

/**
 * Count the occurrences of all tags across blog posts per language and write to json files
 */
async function createTagCount(allBlogs) {
  const tagCountZh: Record<string, number> = {}
  const tagCountEn: Record<string, number> = {}

  allBlogs.forEach((file) => {
    if (file.tags && (!isProduction || file.draft !== true)) {
      const target = file.lang === 'en' ? tagCountEn : tagCountZh
      file.tags.forEach((tag) => {
        const formattedTag = slug(tag)
        if (formattedTag in target) {
          target[formattedTag] += 1
        } else {
          target[formattedTag] = 1
        }
      })
    }
  })

  const formattedZh = await prettier.format(JSON.stringify(tagCountZh, null, 2), { parser: 'json' })
  const formattedEn = await prettier.format(JSON.stringify(tagCountEn, null, 2), { parser: 'json' })
  writeFileSync('./app/tag-data.json', formattedZh)
  writeFileSync('./app/tag-data-en.json', formattedEn)
}

async function createBilingualSlugs(allBlogs) {
  const zhSlugs = new Set<string>()
  const enSlugs = new Set<string>()
  allBlogs.forEach((post) => {
    if (isProduction && post.draft === true) return
    if (post.lang === 'en') {
      enSlugs.add(post.canonicalSlug)
    } else {
      zhSlugs.add(post.canonicalSlug)
    }
  })
  const bilingual = Array.from(zhSlugs)
    .filter((s) => enSlugs.has(s))
    .sort()
  const formatted = await prettier.format(JSON.stringify(bilingual, null, 2), { parser: 'json' })
  writeFileSync('./app/bilingual-slugs.json', formatted)
}

function createSearchIndex(allBlogs) {
  if (
    siteMetadata?.search?.provider === 'kbar' &&
    siteMetadata.search.kbarConfig.searchDocumentsPath
  ) {
    const zhBlogs = allBlogs.filter((post) => post.lang !== 'en')
    const enBlogs = allBlogs.filter((post) => post.lang === 'en')
    writeFileSync(
      `public/${path.basename(siteMetadata.search.kbarConfig.searchDocumentsPath)}`,
      JSON.stringify(allCoreContent(sortPosts(zhBlogs)))
    )
    writeFileSync('public/search-en.json', JSON.stringify(allCoreContent(sortPosts(enBlogs))))
    console.log('Local search index generated...')
  }
}

export const Blog = defineDocumentType(() => ({
  name: 'Blog',
  filePathPattern: 'blog/**/*.mdx',
  contentType: 'mdx',
  fields: {
    title: { type: 'string', required: true },
    date: { type: 'date', required: true },
    tags: { type: 'list', of: { type: 'string' }, default: [] },
    lastmod: { type: 'date' },
    draft: { type: 'boolean' },
    summary: { type: 'string' },
    images: { type: 'json' },
    authors: { type: 'list', of: { type: 'string' } },
    layout: { type: 'string' },
    bibliography: { type: 'string' },
    canonicalUrl: { type: 'string' },
    language: { type: 'string' },
  },
  computedFields: {
    ...computedFields,
    lang: {
      type: 'string',
      resolve: (doc) => getPostLang(doc),
    },
    canonicalSlug: {
      type: 'string',
      resolve: (doc) => getCanonicalSlug(doc),
    },
    path: {
      type: 'string',
      resolve: (doc) => {
        const postLang = getPostLang(doc)
        const cSlug = getCanonicalSlug(doc)
        return postLang === 'en' ? `en/blog/${cSlug}` : `blog/${cSlug}`
      },
    },
    ogImage: {
      type: 'string',
      resolve: (doc) => {
        if (doc.images) {
          const explicit = typeof doc.images === 'string' ? doc.images : doc.images[0]
          if (explicit) return explicit
        }
        return getFirstImageFromBody(doc.body.raw) || siteMetadata.socialBanner
      },
    },
    structuredData: {
      type: 'json',
      resolve: (doc) => {
        const postLang = getPostLang(doc)
        const cSlug = getCanonicalSlug(doc)
        const routePath = postLang === 'en' ? `en/blog/${cSlug}` : `blog/${cSlug}`
        const pageUrl = `${siteMetadata.siteUrl.replace(/\/$/, '')}/${routePath}/`
        const explicitImg = doc.images
          ? typeof doc.images === 'string'
            ? doc.images
            : doc.images[0]
          : null
        const imgPath =
          explicitImg || getFirstImageFromBody(doc.body.raw) || siteMetadata.socialBanner
        const stats = readingTime(doc.body.raw)
        return {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: doc.title,
          datePublished: new Date(doc.date).toISOString(),
          dateModified: new Date(doc.lastmod || doc.date).toISOString(),
          description: doc.summary,
          inLanguage: postLang === 'en' ? 'en-US' : 'zh-CN',
          keywords: doc.tags || [],
          wordCount: stats.words,
          image: toAbsoluteUrl(siteMetadata.siteUrl, imgPath),
          url: pageUrl,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': pageUrl,
          },
          publisher: {
            '@type': 'Person',
            name: postLang === 'en' ? 'Hansen' : siteMetadata.author,
            url:
              postLang === 'en'
                ? `${siteMetadata.siteUrl.replace(/\/$/, '')}/en/`
                : `${siteMetadata.siteUrl.replace(/\/$/, '')}/`,
          },
        }
      },
    },
  },
}))

export const Authors = defineDocumentType(() => ({
  name: 'Authors',
  filePathPattern: 'authors/**/*.mdx',
  contentType: 'mdx',
  fields: {
    name: { type: 'string', required: true },
    avatar: { type: 'string' },
    occupation: { type: 'string' },
    company: { type: 'string' },
    email: { type: 'string' },
    twitter: { type: 'string' },
    bluesky: { type: 'string' },
    linkedin: { type: 'string' },
    github: { type: 'string' },
    layout: { type: 'string' },
  },
  computedFields,
}))

export default makeSource({
  contentDirPath: 'data',
  documentTypes: [Blog, Authors],
  mdx: {
    cwd: process.cwd(),
    remarkPlugins: [
      remarkExtractFrontmatter,
      remarkGfm,
      remarkCjkFriendly,
      remarkCodeTitles,
      remarkMath,
      remarkImgToJsx,
      remarkAlert,
    ],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'prepend',
          headingProperties: {
            className: ['content-header'],
          },
          content: icon,
        },
      ],
      rehypeKatex,
      rehypeKatexNoTranslate,
      [rehypeCitation, { path: path.join(root, 'data') }],
      [rehypePrismPlus, { defaultLanguage: 'js', ignoreMissing: true }],
      rehypePresetMinify,
    ],
  },
  onSuccess: async (importData) => {
    const { allBlogs } = await importData()
    await createTagCount(allBlogs)
    await createBilingualSlugs(allBlogs)
    createSearchIndex(allBlogs)
  },
})
