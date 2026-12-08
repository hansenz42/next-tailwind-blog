import LocaleRootLayout, { buildRootMetadata } from '@/components/LocaleRootLayout'

export const metadata = buildRootMetadata('en')

export default function EnRootLayout({ children }: { children: React.ReactNode }) {
  return <LocaleRootLayout locale="en">{children}</LocaleRootLayout>
}
