import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import { getLocaleConfig, type Locale } from '@/data/i18n'
import SocialIcon from '@/components/social-icons'
import SocialTooltip from '@/components/social-icons/tooltip'
import ViewCounter from './ViewCounter'

export default function Footer({ locale = 'zh' }: { locale?: Locale }) {
  const config = getLocaleConfig(locale)
  const homeHref = config.prefix || '/'

  return (
    <footer>
      <div className="mt-16 flex flex-col items-center">
        <div className="mb-3 flex space-x-4">
          <SocialIcon kind="mail" href={`mailto:${siteMetadata.email}`} size={6} />
          <SocialIcon kind="github" href={siteMetadata.github} size={6} />
          {locale === 'zh' && <SocialIcon kind="zhihu" href={siteMetadata.zhihu} size={6} />}
          <SocialIcon kind="wechat" href={siteMetadata.wechat} size={6} />
          <SocialIcon kind="facebook" href={siteMetadata.facebook} size={6} />
          <SocialIcon kind="youtube" href={siteMetadata.youtube} size={6} />
          <SocialIcon kind="linkedin" href={siteMetadata.linkedin} size={6} />
          <SocialIcon kind="twitter" href={siteMetadata.twitter} size={6} />
          <SocialIcon kind="bluesky" href={siteMetadata.bluesky} size={6} />
          <SocialIcon kind="x" href={siteMetadata.x} size={6} />
          <SocialIcon kind="instagram" href={siteMetadata.instagram} size={6} />
          <SocialIcon kind="threads" href={siteMetadata.threads} size={6} />
          {locale === 'zh' && (
            <SocialTooltip kind="wechat" image={siteMetadata.wechat_qr} href={undefined} size={6} />
          )}
          <SocialIcon kind="jianshu" href={siteMetadata.jianshu} size={6}></SocialIcon>
          <SocialIcon kind="xiaohongshu" href={siteMetadata.xiaohongshu} size={6}></SocialIcon>
        </div>
        <div className="mb-2 flex space-x-2 text-sm text-gray-500 dark:text-gray-400">
          <div>{config.author}</div>
          <div>{` • `}</div>
          <div>{`© ${new Date().getFullYear()}`}</div>
          <div>{` • `}</div>
          <Link href={homeHref}>{config.title}</Link>
          <div>{` • `}</div>
          <Link href={locale === 'en' ? '/en/privacy' : '/privacy'}>
            {locale === 'en' ? 'Privacy' : '隐私政策'}
          </Link>
          <div>{` • `}</div>
          <Link href={locale === 'en' ? '/en/terms' : '/terms'}>
            {locale === 'en' ? 'Terms' : '服务条款'}
          </Link>
        </div>
        <ViewCounter />
        <div className="mb-8 text-sm text-gray-500 dark:text-gray-400">
          <Link href="https://github.com/timlrx/tailwind-nextjs-starter-blog">
            Tailwind Nextjs Theme
          </Link>
        </div>
      </div>
    </footer>
  )
}
