import { sortPosts, allCoreContent } from 'pliny/utils/contentlayer'
import { getPostsByLocale } from '@/lib/posts'
import Main from '../../Main'

export default async function Page() {
  const sortedPosts = sortPosts(getPostsByLocale('en'))
  const posts = allCoreContent(sortedPosts)
  return <Main posts={posts} locale="en" />
}
