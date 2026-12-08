import { Metadata } from 'next'
import {
  generateLocalizedPostMetadata,
  getLocalizedPostStaticParams,
  renderLocalizedPostPage,
} from '@/lib/blog-post-page'

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  return generateLocalizedPostMetadata('en', params.slug)
}

export const generateStaticParams = async () => {
  return getLocalizedPostStaticParams('en')
}

export default async function Page(props: { params: Promise<{ slug: string[] }> }) {
  const params = await props.params
  return renderLocalizedPostPage('en', params.slug)
}
