import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { getPostsByLocale } from '@/lib/posts'
import { genPageMetadata } from 'app/seo'
import ListLayout from '@/layouts/ListLayoutWithTags'

const POSTS_PER_PAGE = 5

export const metadata = genPageMetadata({
  title: 'Blog',
  locale: 'en',
  canonicalPath: '/en/blog',
  alternateZhPath: '/blog',
  alternateEnPath: '/en/blog',
})

export default async function BlogPage() {
  const posts = allCoreContent(sortPosts(getPostsByLocale('en')))
  const pageNumber = 1
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE)
  const initialDisplayPosts = posts.slice(0, POSTS_PER_PAGE * pageNumber)
  const pagination = {
    currentPage: pageNumber,
    totalPages,
  }

  return (
    <ListLayout
      posts={posts}
      initialDisplayPosts={initialDisplayPosts}
      pagination={pagination}
      title="All Posts"
      locale="en"
    />
  )
}
