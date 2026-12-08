import LocaleRootLayout, { buildRootMetadata } from '@/components/LocaleRootLayout'

export const metadata = buildRootMetadata('zh')

export default function ZhRootLayout({ children }: { children: React.ReactNode }) {
  return <LocaleRootLayout locale="zh">{children}</LocaleRootLayout>
}
