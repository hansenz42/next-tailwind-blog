import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: '服务条款',
  description: 'www.imassen.com 及其关联个人效率工具的服务条款与使用说明。',
  locale: 'zh',
  canonicalPath: '/terms',
  alternateZhPath: '/terms',
  alternateEnPath: '/en/terms',
})

export default function TermsPage() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14 dark:text-gray-100">
          服务条款
        </h1>
        <p className="text-base leading-7 text-gray-500 dark:text-gray-400">
          最后更新日期：2026 年 12 月 12 日
        </p>
      </div>

      <div className="prose dark:prose-invert max-w-none pt-8 pb-12">
        <h2>1. 接受条款</h2>
        <p>
          访问或使用 <strong>www.imassen.com</strong>（“本站”）以及由本站维护者（Hansen）
          出于个人效率与自动化用途运行的 Google Workspace / Gmail API 本地命令行工具与集成应用
          （“本应用”），即表示您同意受本服务条款的约束。
        </p>

        <h2>2. 服务性质</h2>
        <p>
          本站为个人技术博客，提供技术文章与开源项目分享；本应用为面向维护者本人使用的本地个人效率与自动化集成工具，
          不面向公众提供商业化 SaaS 服务。
        </p>

        <h2>3. 授权与合规使用</h2>
        <ul>
          <li>
            本应用仅在获得用户明确 OAuth 2.0 授权后，通过 Google 官方 API 访问用户本人的 Google
            Workspace 资源。
          </li>
          <li>
            使用本应用需遵守相关法律法规以及 Google API
            服务条款，不得用于垃圾邮件发送、未授权数据抓取或其他滥用行为。
          </li>
        </ul>

        <h2>4. 知识产权</h2>
        <p>
          除非另有说明，本站发布的原创文章及内容归作者所有，转载请注明出处；本应用所依赖的第三方开源组件与
          Google 服务分别受其各自许可协议与服务条款约束。
        </p>

        <h2>5. 免责声明</h2>
        <p>
          本站与本应用均按“现状（AS
          IS）”提供，不作任何明示或暗示的担保（包括但不限于适销性、特定用途适用性或持续可用性）。
          维护者不对因使用或无法使用本站、本应用或第三方 API
          变更所引起的任何直接或间接损失承担责任。
        </p>

        <h2>6. 终止与条款变更</h2>
        <p>
          用户可随时在{' '}
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google 账号权限管理页面
          </a>{' '}
          撤销授权以终止使用本应用。维护者保留随时更新本条款的权利，更新后的条款将在本页面公布后生效。
        </p>

        <h2>7. 联系方式</h2>
        <p>
          如对本服务条款有任何疑问，请通过邮件联系：
          <a href="mailto:hansen.zheng93@gmail.com">hansen.zheng93@gmail.com</a>。
        </p>
      </div>
    </div>
  )
}
