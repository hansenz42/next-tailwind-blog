import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Privacy Policy',
  description:
    'Privacy policy and Google user data handling practices for www.imassen.com and its associated personal productivity tools.',
  locale: 'en',
  canonicalPath: '/en/privacy',
  alternateZhPath: '/privacy',
  alternateEnPath: '/en/privacy',
})

export default function PrivacyPage() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14 dark:text-gray-100">
          Privacy Policy
        </h1>
        <p className="text-base leading-7 text-gray-500 dark:text-gray-400">
          Last updated: December 12, 2026
        </p>
      </div>

      <div className="prose dark:prose-invert max-w-none pt-8 pb-12">
        <h2>1. Scope</h2>
        <p>
          This Privacy Policy applies to <strong>www.imassen.com</strong> (the &ldquo;Site&rdquo;)
          and personal local CLI and productivity integrations operated by the site owner (Hansen)
          using Google Workspace and Gmail APIs (the &ldquo;Application&rdquo;).
        </p>

        <h2>2. Information Collected and How It Is Used</h2>
        <ul>
          <li>
            <strong>Website Analytics</strong>: The Site uses privacy-friendly Umami analytics for
            aggregated traffic metrics without collecting personally identifiable information or
            using cross-site tracking cookies.
          </li>
          <li>
            <strong>Google User Data</strong>: When authorized via Google OAuth 2.0, the Application
            accesses Google Workspace services (such as Gmail, Calendar, Drive, Docs, Sheets,
            Slides, and Tasks) strictly to perform user-initiated local queries, organization,
            drafting, and workflow automation on the user&rsquo;s own account.
          </li>
        </ul>

        <h2>3. Local Processing and Storage</h2>
        <p>
          All data retrieved via Google APIs is processed locally on the authorized user&rsquo;s own
          device. <strong>No Google user data is uploaded to, stored on, or proxied through</strong>{' '}
          any external third-party server. OAuth tokens are stored encrypted locally on the
          user&rsquo;s machine or in the operating system keyring.
        </p>

        <h2>4. Data Sharing and Disclosure</h2>
        <p>
          The Application does <strong>not</strong> sell, rent, trade, or share Google user data
          with third parties, nor does it use Google user data for advertising, profiling, or
          training generalized AI/ML models.
        </p>

        <h2>5. Google API Services User Data Policy</h2>
        <p>
          The Application&rsquo;s use and transfer of information received from Google APIs adheres
          to the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>

        <h2>6. Revoking Access and Data Deletion</h2>
        <p>
          You may revoke the Application&rsquo;s access at any time from your{' '}
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Account Permissions
          </a>{' '}
          page and remove local credentials on your device via logout or deleting the local
          configuration directory.
        </p>

        <h2>7. Contact</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact{' '}
          <a href="mailto:hansen.zheng93@gmail.com">hansen.zheng93@gmail.com</a>.
        </p>
      </div>
    </div>
  )
}
