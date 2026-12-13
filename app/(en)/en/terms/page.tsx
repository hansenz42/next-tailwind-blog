import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Terms of Service',
  description:
    'Terms of Service for www.imassen.com and its associated personal productivity tools.',
  locale: 'en',
  canonicalPath: '/en/terms',
  alternateZhPath: '/terms',
  alternateEnPath: '/en/terms',
})

export default function TermsPage() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14 dark:text-gray-100">
          Terms of Service
        </h1>
        <p className="text-base leading-7 text-gray-500 dark:text-gray-400">
          Last updated: December 12, 2026
        </p>
      </div>

      <div className="prose dark:prose-invert max-w-none pt-8 pb-12">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using <strong>www.imassen.com</strong> (the &ldquo;Site&rdquo;) or the
          personal local CLI and productivity integrations operated by the site owner (Hansen) using
          Google Workspace and Gmail APIs (the &ldquo;Application&rdquo;), you agree to be bound by
          these Terms of Service.
        </p>

        <h2>2. Nature of Service</h2>
        <p>
          The Site is a personal technical blog sharing engineering articles and open-source
          projects. The Application is a personal local productivity and workflow automation tool
          operated solely for its owner&rsquo;s use and is not offered as a commercial public SaaS
          service.
        </p>

        <h2>3. Authorization and Acceptable Use</h2>
        <ul>
          <li>
            The Application accesses Google Workspace resources solely via official Google APIs
            after explicit OAuth 2.0 authorization by the account holder.
          </li>
          <li>
            Use of the Application must comply with applicable laws and Google&rsquo;s API Terms of
            Service, and may not be used for spam, unauthorized scraping, or abusive activity.
          </li>
        </ul>

        <h2>4. Intellectual Property</h2>
        <p>
          Unless otherwise noted, original articles and content published on the Site belong to the
          author. Third-party open-source dependencies and Google services remain governed by their
          respective licenses and terms.
        </p>

        <h2>5. Disclaimer of Warranties</h2>
        <p>
          The Site and the Application are provided &ldquo;AS IS&rdquo; without warranties of any
          kind, express or implied, including merchantability, fitness for a particular purpose, or
          uninterrupted availability. The maintainer is not liable for any direct or indirect
          damages arising from the use of or inability to use the Site, the Application, or
          third-party API changes.
        </p>

        <h2>6. Termination and Updates</h2>
        <p>
          You may discontinue use of the Application at any time by revoking access on your{' '}
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Account Permissions
          </a>{' '}
          page. These Terms may be updated periodically, with changes taking effect once posted on
          this page.
        </p>

        <h2>7. Contact</h2>
        <p>
          If you have any questions about these Terms of Service, please contact{' '}
          <a href="mailto:hansen.zheng93@gmail.com">hansen.zheng93@gmail.com</a>.
        </p>
      </div>
    </div>
  )
}
