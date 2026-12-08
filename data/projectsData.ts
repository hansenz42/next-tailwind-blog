import type { Locale } from './i18n'

interface Project {
  title: string
  description: string
  href?: string
  imgSrc?: string
}

const projectsByLocale: Record<Locale, Project[]> = {
  zh: [
    {
      title: 'Miremo 米墨笔记',
      description: '轻松记录，AI 整理，知识图谱索引，高效管理个人知识库。',
      imgSrc: '/static/images/miremo.png',
      href: 'https://miremo.imassen.com',
    },
  ],
  en: [
    {
      title: 'Miremo | AI Notetaking Tool',
      description:
        'Effortless notetaking with AI organization and knowledge graph indexing for personal knowledge management.',
      imgSrc: '/static/images/miremo.png',
      href: 'https://miremo.imassen.com',
    },
  ],
}

export function getProjectsData(locale: Locale = 'zh'): Project[] {
  return projectsByLocale[locale]
}

export default projectsByLocale.zh
