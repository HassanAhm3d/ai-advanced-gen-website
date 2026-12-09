/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import type { Metadata } from 'next';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy — AI Advanced Gen',
  description:
    'How AI Advanced Gen collects, uses, stores, and protects personal information, for visitors and clients in Canada and the United States.',
};

const CONTACT_EMAIL = 'aiadvancedgen@gmail.com';
const EFFECTIVE_DATE = 'September 14, 2026';

export default function PrivacyPolicy() {
  return (
    <>
      <header className="legal-header">
        <div className="container legal-header-inner">
          <a href="/" className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/logo.jpg"
              alt="AI Advanced Gen"
              width={34}
              height={34}
              style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
            />
            <span>
              AI Advanced Gen<span className="nav-logo-dot">.</span>
            </span>
          </a>
          <a href="/" className="legal-back">← Back to site</a>
        </div>
      </header>

      <main className="legal-page">
        <div className="container legal-body">
          <p className="section-tag">Legal</p>
          <h1 className="section-headline">Privacy Policy</h1>
          <p className="legal-meta">Effective {EFFECTIVE_DATE}</p>

          <p>
            AI Advanced Gen (&ldquo;we&rdquo;, &ldquo;us&rdquo;) builds websites, AI agents, and automation for
            businesses. This policy explains what personal information we collect, how we use it, who we share it
            with, and the choices and rights you have. It applies to this website and to how we handle inquiries
            and client information. We are based in Ontario, Canada, and work with clients in Canada and the
            United States.
          </p>

          <h2>1. Information we collect</h2>
          <h3>Information you give us</h3>
          <p>When you use our contact form, we collect:</p>
          <ul>
            <li>your name and email address;</li>
            <li>your type of business and, if you choose to share it, your budget range;</li>
            <li>the message you write to us.</li>
          </ul>
          <p>
            If you email us, book a call, or become a client, we also keep the information you share in those
            conversations, such as project details, contact information for your team, and billing details.
          </p>

          <h3>Information collected automatically</h3>
          <p>
            Like any website, our hosting provider processes technical information when you visit, such as your
            IP address, browser type, and the pages you request. This is needed to deliver the site, protect it
            from abuse (for example, limiting repeated form submissions), and fix problems. These logs are kept
            only for a short period.
          </p>
          <p>
            We use a privacy-friendly analytics service to understand how many people visit and which pages are
            useful. It records general information such as the page viewed, the website that referred you, your
            country, and your device and browser type. It does not use cookies and is designed not to identify
            individual visitors.
          </p>
          <p>
            We do not use advertising cookies, tracking pixels, or third-party ad networks, and this website does
            not set cookies.
          </p>

          <h2>2. How we use your information</h2>
          <ul>
            <li>to reply to your inquiry and send you an automatic confirmation that we received it;</li>
            <li>to follow up about your project, schedule calls, and prepare quotes;</li>
            <li>to deliver our services, manage our client relationship, and invoice you if you become a client;</li>
            <li>to keep our website and systems secure and working properly;</li>
            <li>to understand, in aggregate, how our website is used so we can improve it;</li>
            <li>to meet legal, tax, and accounting obligations.</li>
          </ul>
          <p>
            <strong>We do not sell or rent your personal information</strong>, and we do not share it with anyone
            for their own marketing or advertising.
          </p>

          <h2>3. Consent</h2>
          <p>
            By submitting our contact form, you agree that we may use the information you provide to respond to
            your inquiry and follow up about it. We will not add you to a newsletter or send you marketing emails
            unless you separately and clearly agree to receive them. You can withdraw your consent at any time by
            emailing us; if you do, we will stop contacting you, subject to any information we must keep by law.
          </p>

          <h2>4. Who we share information with</h2>
          <p>
            We use a small number of service providers to run our business. They handle personal information to
            provide their services to us, in these categories:
          </p>
          <ul>
            <li><strong>Website hosting</strong> — to run this website and receive contact form submissions.</li>
            <li><strong>Email and cloud storage</strong> — to send and receive email and keep secure backups.</li>
            <li><strong>Server hosting</strong> — to run the private system we use to manage inquiries and client records.</li>
            <li><strong>Website analytics</strong> — to measure visits in aggregate, as described above.</li>
            <li>
              <strong>AI service providers</strong> — to power internal tools that help us look up and update our
              records, which may process inquiry details when we use them.
            </li>
          </ul>
          <p>
            We share only what each provider needs to do its job for us. We don&rsquo;t publish the specific
            vendors we use for security reasons, but you can ask us for a list at any time.
          </p>
          <p>
            We may also disclose information if required by law, to protect our rights or the safety of others, or
            as part of a sale, merger, or reorganization of our business, in which case this policy would continue
            to apply to your information.
          </p>

          <h2>5. Where your information is stored</h2>
          <p>
            Our website, email, records system, and backups are operated by providers located primarily in the
            United States. If you are in Canada, this means your information is stored and processed outside
            Canada, and may be accessible to courts, law enforcement, and national security authorities in those
            countries under their laws.
          </p>

          <h2>6. How long we keep it</h2>
          <ul>
            <li>
              <strong>Inquiries that don&rsquo;t become projects:</strong> we delete them within 24 months of our
              last contact with you.
            </li>
            <li>
              <strong>Clients:</strong> we keep information for as long as we work together, and afterwards for as
              long as needed for tax, accounting, and legal purposes (in Canada, generally up to six years).
            </li>
            <li>
              <strong>Backups:</strong> deleted information can remain in our backups for up to 35 days before
              those backups are automatically removed.
            </li>
          </ul>
          <p>You can ask us to delete your information sooner; see section 8.</p>

          <h2>7. How we protect it</h2>
          <p>
            All connections to our website and systems are encrypted (HTTPS). Access to client records is limited to
            our founders and protected by passwords and access controls, and we keep regular backups. No system is
            perfectly secure, but we take reasonable steps to protect your information and will notify you and the
            appropriate authorities if a breach creates a real risk of significant harm, as required by law.
          </p>

          <h2>8. Your rights</h2>
          <p>
            Wherever you live, you can ask us to tell you what personal information we hold about you, give you a
            copy, correct it, or delete it, and you can withdraw your consent to our use of it. Email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We may need to confirm your identity first, and
            we will respond within 30 days. We will not treat you differently for exercising these rights.
          </p>

          <h3>Canada</h3>
          <p>
            We handle personal information in line with the Personal Information Protection and Electronic
            Documents Act (PIPEDA) and Canada&rsquo;s Anti-Spam Legislation (CASL). If you are not satisfied with our
            response, you can contact the{' '}
            <a href="https://www.priv.gc.ca" target="_blank" rel="noopener noreferrer">
              Office of the Privacy Commissioner of Canada
            </a>
            . Residents of Quebec can also contact the{' '}
            <a href="https://www.cai.gouv.qc.ca" target="_blank" rel="noopener noreferrer">
              Commission d&rsquo;accès à l&rsquo;information du Québec
            </a>
            .
          </p>

          <h3>United States</h3>
          <p>
            Depending on your state (for example California, Virginia, Colorado, Connecticut, Texas, or Oregon), you
            may have rights under state privacy laws. We extend the access, correction, and deletion rights above to
            all U.S. residents. We do not sell personal information, do not share it for cross-context behavioral
            advertising, and do not use sensitive personal information to infer characteristics about you. You may
            use an authorized agent to make a request on your behalf. If we deny your request, you can reply to our
            decision to appeal it.
          </p>

          <h2>9. Emails from us</h2>
          <p>
            When you contact us, we send an automatic confirmation and then reply about your inquiry. These are
            messages you asked for, not marketing. If we ever send marketing emails, it will only be with your
            consent, each one will identify us, and each will include an easy way to unsubscribe. To stop any emails
            from us, reply and tell us.
          </p>

          <h2>10. Children</h2>
          <p>
            Our website and services are intended for businesses and are not directed to children under 16. We do
            not knowingly collect personal information from children. If you believe a child has sent us
            information, contact us and we will delete it.
          </p>

          <h2>11. Changes to this policy</h2>
          <p>
            We may update this policy as our business or the law changes. We will post the updated version on this
            page and change the effective date at the top. If we make significant changes, we will take reasonable
            steps to let affected clients know.
          </p>

          <h2>12. Contact us</h2>
          <p>
            Questions or requests about your privacy go to our Privacy Officer at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
