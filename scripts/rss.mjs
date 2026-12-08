import { writeFileSync, mkdirSync } from 'fs'
import path from 'path'
import { slug } from 'github-slugger'
import { escape } from 'pliny/utils/htmlEscaper.js'
import siteMetadata from '../data/siteMetadata.js'
import tagDataZh from '../app/tag-data.json' with { type: 'json' }
import tagDataEn from '../app/tag-data-en.json' with { type: 'json' }
import { allBlogs } from '../.contentlayer/generated/index.mjs'
import { sortPosts } from 'pliny/utils/contentlayer.js'

const outputFolder = process.env.EXPORT ? 'out' : 'public'

const localeFeeds = [
  {
    lang: 'zh',
    title: '阿森毛不多',
    author: '浩森 Hansen',
    description:
      '浩森的技术博客：系统架构、AI Agent、知识工程、本体论、算法工程与云原生技术实践。',
    language: 'zh-CN',
    prefix: '',
    tagData: tagDataZh,
  },
  {
    lang: 'en',
    title: "Hansen's Tech Blog",
    author: 'Hansen',
    description:
      'Technical essays on system architecture, AI agents, knowledge engineering, ontology, algorithm engineering, and cloud-native systems.',
    language: 'en-US',
    prefix: 'en',
    tagData: tagDataEn,
  },
]

const generateRssItem = (config, localeConfig, post) => `
  <item>
    <guid>${config.siteUrl}/${post.path}/</guid>
    <title>${escape(post.title)}</title>
    <link>${config.siteUrl}/${post.path}/</link>
    ${post.summary ? `<description>${escape(post.summary)}</description>` : ''}
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <author>${config.email} (${localeConfig.author})</author>
    ${post.tags ? post.tags.map((t) => `<category>${escape(t)}</category>`).join('') : ''}
  </item>
`

const generateRss = (config, localeConfig, posts, feedRelativePath) => {
  const blogLink = localeConfig.prefix
    ? `${config.siteUrl}/${localeConfig.prefix}/blog/`
    : `${config.siteUrl}/blog/`
  return `
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>${escape(localeConfig.title)}</title>
      <link>${blogLink}</link>
      <description>${escape(localeConfig.description)}</description>
      <language>${localeConfig.language}</language>
      <managingEditor>${config.email} (${localeConfig.author})</managingEditor>
      <webMaster>${config.email} (${localeConfig.author})</webMaster>
      <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
      <atom:link href="${config.siteUrl}/${feedRelativePath}" rel="self" type="application/rss+xml"/>
      ${posts.map((post) => generateRssItem(config, localeConfig, post)).join('')}
    </channel>
  </rss>
`
}

async function generateLocaleRSS(config, localeConfig, posts, page = 'feed.xml') {
  const publishPosts = posts.filter((post) => post.draft !== true && post.lang === localeConfig.lang)
  if (publishPosts.length === 0) return

  const sortedPosts = sortPosts(publishPosts)
  const rootFeedPath = localeConfig.prefix ? `${localeConfig.prefix}/${page}` : page
  const rootFeedDir = path.join(outputFolder, localeConfig.prefix)
  mkdirSync(rootFeedDir, { recursive: true })
  writeFileSync(
    path.join(outputFolder, rootFeedPath),
    generateRss(config, localeConfig, sortedPosts, rootFeedPath)
  )

  for (const tag of Object.keys(localeConfig.tagData)) {
    const filteredPosts = sortedPosts.filter(
      (post) => post.tags && post.tags.map((t) => slug(t)).includes(tag)
    )
    if (filteredPosts.length === 0) continue
    const tagFeedRelative = localeConfig.prefix
      ? `${localeConfig.prefix}/tags/${tag}/${page}`
      : `tags/${tag}/${page}`
    const rssDir = path.join(outputFolder, localeConfig.prefix, 'tags', tag)
    mkdirSync(rssDir, { recursive: true })
    writeFileSync(
      path.join(rssDir, page),
      generateRss(config, localeConfig, filteredPosts, tagFeedRelative)
    )
  }
}

const rss = async () => {
  for (const localeConfig of localeFeeds) {
    await generateLocaleRSS(siteMetadata, localeConfig, allBlogs)
  }
  console.log('RSS feeds (zh & en) generated...')
}

export default rss
