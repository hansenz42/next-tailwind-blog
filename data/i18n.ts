import siteMetadata from './siteMetadata'

export type Locale = 'zh' | 'en'

export interface LocaleConfig {
  locale: Locale
  htmlLang: string
  ogLocale: string
  dateLocale: string
  prefix: string
  title: string
  headerTitle: string
  author: string
  description: string
  heroSubtitle: string
  rssPath: string
  searchPath: string
  navLinks: { href: string; title: string }[]
  ui: {
    home: string
    blog: string
    tags: string
    projects: string
    about: string
    allPosts: string
    readMore: string
    publishedOn: string
    previous: string
    next: string
    of: string
    noPosts: string
    noTags: string
    previousArticle: string
    nextArticle: string
    backToBlog: string
    projectsTagline: string
    tagsDescription: string
    switchLangLabel: string
    switchLangShort: string
    otherVersionPrompt: string
    notFoundTitle: string
    notFoundDesc: string
    backToHome: string
  }
}

export const localeConfigs: Record<Locale, LocaleConfig> = {
  zh: {
    locale: 'zh',
    htmlLang: 'zh-CN',
    ogLocale: 'zh_CN',
    dateLocale: 'zh-CN',
    prefix: '',
    title: '阿森毛不多',
    headerTitle: '阿森毛不多',
    author: '浩森 Hansen',
    description: '浩森的技术博客：系统架构、AI Agent、知识工程、本体论、算法工程与云原生技术实践。',
    heroSubtitle: '系统架构师：知识工程，算法工程，云原生技术',
    rssPath: '/feed.xml',
    searchPath: '/search.json',
    navLinks: [
      { href: '/', title: '首页' },
      { href: '/blog', title: '博客' },
      { href: '/tags', title: '标签' },
      { href: '/projects', title: '项目' },
      { href: '/about', title: '关于' },
      { href: '/feed.xml', title: 'RSS' },
    ],
    ui: {
      home: '首页',
      blog: '博客',
      tags: '标签',
      projects: '项目',
      about: '关于',
      allPosts: '全部文章',
      readMore: '阅读全文',
      publishedOn: '发布于',
      previous: '上一页',
      next: '下一页',
      of: '/',
      noPosts: '暂无文章。',
      noTags: '暂无标签。',
      previousArticle: '上一篇',
      nextArticle: '下一篇',
      backToBlog: '返回博客列表',
      projectsTagline: '实践，是检验理论的唯一标准。',
      tagsDescription: '文章主题与标签索引',
      switchLangLabel: 'Switch to English',
      switchLangShort: 'EN',
      otherVersionPrompt: 'Read English version',
      notFoundTitle: '页面未找到',
      notFoundDesc: '抱歉，你访问的页面不存在，可以从首页继续浏览其他文章。',
      backToHome: '返回首页',
    },
  },
  en: {
    locale: 'en',
    htmlLang: 'en',
    ogLocale: 'en_US',
    dateLocale: 'en-US',
    prefix: '/en',
    title: "Hansen's Tech Blog",
    headerTitle: 'Hansen',
    author: 'Hansen',
    description:
      'Technical essays on system architecture, AI agents, knowledge engineering, ontology, algorithm engineering, and cloud-native systems.',
    heroSubtitle:
      'System Architect: Knowledge engineering, algorithm engineering, and cloud-native technology.',
    rssPath: '/en/feed.xml',
    searchPath: '/search-en.json',
    navLinks: [
      { href: '/en', title: 'Home' },
      { href: '/en/blog', title: 'Blog' },
      { href: '/en/tags', title: 'Tags' },
      { href: '/en/projects', title: 'Projects' },
      { href: '/en/about', title: 'About' },
      { href: '/en/feed.xml', title: 'RSS' },
    ],
    ui: {
      home: 'Home',
      blog: 'Blog',
      tags: 'Tags',
      projects: 'Projects',
      about: 'About',
      allPosts: 'All Posts',
      readMore: 'Read more',
      publishedOn: 'Published on',
      previous: 'Previous',
      next: 'Next',
      of: 'of',
      noPosts: 'No posts found.',
      noTags: 'No tags found.',
      previousArticle: 'Previous Article',
      nextArticle: 'Next Article',
      backToBlog: 'Back to the blog',
      projectsTagline: 'Practice is the sole criterion for testing truth.',
      tagsDescription: 'Topics and tags I write about',
      switchLangLabel: '切换到中文版',
      switchLangShort: '中文',
      otherVersionPrompt: '阅读中文版',
      notFoundTitle: 'Page not found',
      notFoundDesc:
        "Sorry, we couldn't find this page. You can find plenty of other articles on the homepage.",
      backToHome: 'Back to homepage',
    },
  },
}

export function getLocaleConfig(locale: Locale): LocaleConfig {
  return localeConfigs[locale]
}

export function getLocaleFromPathname(pathname: string): Locale {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return 'en'
  }
  return 'zh'
}

export function getFullUrl(path: string): string {
  const cleanSiteUrl = siteMetadata.siteUrl.replace(/\/$/, '')
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  // Keep file URLs (.xml, .json, .png, etc.) without trailing slash; match Next.js trailingSlash: true for pages
  if (cleanPath === '/' || /\.[a-z0-9]+$/i.test(cleanPath) || cleanPath.endsWith('/')) {
    return `${cleanSiteUrl}${cleanPath}`
  }
  return `${cleanSiteUrl}${cleanPath}/`
}
