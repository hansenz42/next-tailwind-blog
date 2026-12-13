import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: '隐私政策',
  description: 'www.imassen.com 及其关联个人效率工具的隐私政策与 Google 用户数据处理说明。',
  locale: 'zh',
  canonicalPath: '/privacy',
  alternateZhPath: '/privacy',
  alternateEnPath: '/en/privacy',
})

export default function PrivacyPage() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14 dark:text-gray-100">
          隐私政策
        </h1>
        <p className="text-base leading-7 text-gray-500 dark:text-gray-400">
          最后更新日期：2026 年 12 月 12 日
        </p>
      </div>

      <div className="prose dark:prose-invert max-w-none pt-8 pb-12">
        <h2>1. 适用范围</h2>
        <p>
          本隐私政策适用于 <strong>www.imassen.com</strong>（“本站”）以及由本站维护者（Hansen）
          出于个人效率与自动化用途运行的 Google Workspace / Gmail API 本地命令行工具与集成应用
          （“本应用”）。
        </p>

        <h2>2. 信息收集与使用方式</h2>
        <ul>
          <li>
            <strong>网站访问数据</strong>：本站使用 Umami 进行匿名聚合访问统计，不收集个人身份信息，
            不使用跨站追踪 Cookie。
          </li>
          <li>
            <strong>Google 用户数据</strong>：当通过 Google OAuth 2.0 授权本应用访问 Google
            Workspace 服务（例如 Gmail、Google Calendar、Google
            Drive、Docs、Sheets、Slides、Tasks）时，
            授权仅用于由用户本人发起的本地查询、整理、草稿与发送等自动化操作。
          </li>
        </ul>

        <h2>3. 数据存储与本地处理</h2>
        <p>
          通过 Google API 获取的所有数据仅在授权用户本人的本地设备内存中实时处理，
          <strong>不会上传、存储或转发至任何第三方服务器</strong>。OAuth 访问令牌（Token）
          仅以加密形式保存在用户本机配置目录或操作系统密钥链中。
        </p>

        <h2>4. 数据共享与披露</h2>
        <p>
          本应用<strong>不会</strong>向任何第三方出售、出租、交易或共享 Google 用户数据，也不将
          Google 用户数据用于广告投放、画像分析或训练通用 AI/机器学习模型。
        </p>

        <h2>5. Google API 服务用户数据政策合规声明</h2>
        <p>
          本应用对从 Google API 收到的信息的使用和传输完全遵守{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          ，包括其中的有限使用（Limited Use）要求。
        </p>

        <h2>6. 权限撤销与数据删除</h2>
        <p>
          您可随时通过{' '}
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google 账号权限管理页面
          </a>{' '}
          撤销本应用的访问授权，并在本地运行登出命令或删除本地凭据文件以清除已保存的授权令牌。
        </p>

        <h2>7. 联系方式</h2>
        <p>
          如对本隐私政策有任何疑问，请通过邮件联系：
          <a href="mailto:hansen.zheng93@gmail.com">hansen.zheng93@gmail.com</a>。
        </p>
      </div>
    </div>
  )
}
