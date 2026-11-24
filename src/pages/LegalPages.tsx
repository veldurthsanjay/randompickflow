import { ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { SITE_CONFIG } from '../config/site';
import { useAppStore } from '../stores/useAppStore';

function LegalShell({
  title,
  description,
  path,
  children,
}: {
  title: string;
  description: string;
  path: string;
  children: ReactNode;
}) {
  return (
    <>
      <SeoHead
        title={`${title} | ${SITE_CONFIG.name}`}
        description={description}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: title, path },
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10 pb-8 space-y-6">
        <header className="space-y-2 pb-6 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: {SITE_CONFIG.legalUpdated} · {SITE_CONFIG.domain}
          </p>
        </header>
        <div className="space-y-5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
          {children}
        </div>
      </article>
    </>
  );
}

export function PrivacyPolicyPage() {
  const setConsentModalOpen = useAppStore((s) => s.setConsentModalOpen);

  return (
    <LegalShell
      title="Privacy Policy"
      description="How RandomPickFlow handles local browser storage, imported files, classroom lists, and optional cookies."
      path="/privacy-policy"
    >
      <p>
        RandomPickFlow is built to keep your data private and on your own device. Core picker tools, including Spin the Wheel, Random Team Generator, Classroom Random Picker, and PickFlow Builder, run directly inside your web browser with no account or sign-up required.
      </p>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">1. Browser Storage & Imported Files</h2>
      <p>
        Your wheel entries, saved wheels, style presets, classroom rosters, student participation counts, and PickFlow workflows are saved privately on your device. Files imported through Smart Import (such as spreadsheets, text files, documents, or photos) are read directly by your web browser and are never uploaded to any server.
      </p>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">2. Student & Participant Privacy</h2>
      <p>
        We treat participant names, classroom rosters, and uploaded lists with strict confidentiality. RandomPickFlow never sells, collects, or shares participant names or roster contents with analytics or advertising services. When you choose to create a shareable wheel link, the entries are kept directly inside the link address itself so they are not sent to our servers, and only after you confirm that no private information is included.
      </p>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">3. Analytics & Usage Measurement</h2>
      <p>
        We use anonymous product analytics to understand general tool usage and improve site reliability. Analytics cookies and measurement pings only activate if you choose to accept optional cookies. If you decline or withdraw consent, analytics is immediately turned off. We track only high-level, aggregate statistics (such as tool type, spin counts, or export formats) and never your entries, participant names, or uploaded files.
      </p>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">4. Cookies & Choices</h2>
      <p>
        We keep cookie usage minimal and transparent:
      </p>
      <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
        <li>
          <strong>Essential Storage:</strong> Required for core website features, such as remembering your light or dark theme and keeping your saved wheels and rosters on this device.
        </li>
        <li>
          <strong>Analytics Cookies (Optional):</strong> Measures aggregate, anonymous website traffic to help us improve tool performance. Active only when you grant permission.
        </li>
        <li>
          <strong>Advertising Cookies (Optional):</strong> When advertising is active, third-party partners like Google use cookies to serve non-intrusive ads based on prior visits to this or other websites. You can manage personalized ad preferences through{' '}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            Google Ads Settings
          </a>
          ,{' '}
          <a
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            Google My Ad Center
          </a>
          , or{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            AboutAds.info
          </a>
          . In regions requiring certified consent (such as the EEA, UK, and Switzerland), an approved consent notice provides granular choice before any ads are served. Ads never overlay the spinning wheel, action buttons, or winner announcements.
        </li>
      </ul>
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setConsentModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
        >
          Manage Cookie Preferences
        </button>
      </div>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">5. Contact & Support</h2>
      <p>
        If you have any questions about this Privacy Policy or your data choices, please reach out via our{' '}
        <Link to="/contact" className="text-violet-700 dark:text-violet-400 underline underline-offset-2">
          Contact page
        </Link>{' '}
        or email us directly at{' '}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="font-semibold text-violet-700 dark:text-violet-400 hover:underline">
          {SITE_CONFIG.contactEmail}
        </a>
        .
      </p>
    </LegalShell>
  );
}

export function TermsOfServicePage() {
  return (
    <LegalShell
      title="Terms of Service"
      description="Terms governing the free use of RandomPickFlow random selection tools and workflows."
      path="/terms-of-service"
    >
      <p>
        By accessing or using RandomPickFlow ({SITE_CONFIG.domain}), you agree to these Terms of Service. Core tools are provided free of charge for educational, personal, creative, and business decision-making.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">1. Fairness & Acceptable Use</h2>
      <p>
        Random selections are generated directly in your browser using secure, unbiased randomization. When organizing regulated promotions, sweepstakes, or legal raffles, you are responsible for following applicable local laws and verifying eligibility rules independently.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">2. Saved Data Responsibility</h2>
      <p>
        Because saved wheels, classroom lists, and workflows are stored in your browser, clearing your browser data may delete saved items. Use the built-in backup, CSV, or PDF export options to keep copies of important lists.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">3. Availability</h2>
      <p>
        RandomPickFlow is provided on an "as is" and "as available" basis without warranties of any kind.
      </p>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  const setConsentModalOpen = useAppStore((s) => s.setConsentModalOpen);
  return (
    <LegalShell
      title="Cookie Policy"
      description="Details on essential browser storage and optional cookies on RandomPickFlow."
      path="/cookie-policy"
    >
      <p>
        Detailed cookie and data practice information is consolidated directly in our{' '}
        <Link to="/privacy-policy" className="text-violet-700 dark:text-violet-400 font-semibold underline underline-offset-2">
          Privacy Policy
        </Link>
        . Core picker tools run directly on your device using essential storage for theme preferences and saved wheels. Optional analytics or advertising cookies only activate with your explicit permission.
      </p>
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setConsentModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
        >
          Cookie preferences
        </button>
      </div>
    </LegalShell>
  );
}

export function AboutPage() {
  return (
    <LegalShell
      title="About RandomPickFlow"
      description="Learn how RandomPickFlow builds fast, fair, and easy-to-use random selection tools for everyone."
      path="/about"
    >
      <p>
        RandomPickFlow ({SITE_CONFIG.domain}) is a free random selection platform built for teachers, content creators, event hosts, teams, and everyday decision-makers.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">Design Principles</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Ready Right Away:</strong> Every tool works the moment the page opens with no sign-up walls or hidden steps.
        </li>
        <li>
          <strong>Fair Results:</strong> Every pick is unbiased and genuinely random. Whenever weighted odds or classroom fairness tracking are turned on, the interface shows it clearly.
        </li>
        <li>
          <strong>Built for Privacy:</strong> Your participant lists, imported files, and student rosters stay on your device by default.
        </li>
        <li>
          <strong>Respectful Advertising:</strong> Any future ads stay strictly outside spinning controls, winner announcements, and presentation mode.
        </li>
      </ul>
    </LegalShell>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Feature Suggestion');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <LegalShell
      title="Contact & Support"
      description="Reach out with bug reports, accessibility feedback, sponsorship inquiries, or feature suggestions for RandomPickFlow."
      path="/contact"
    >
      <p>
        Have feedback, spotted an issue, or want to discuss sponsorships? You can email us directly at{' '}
        <a
          href={`mailto:${SITE_CONFIG.contactEmail}`}
          className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
        >
          {SITE_CONFIG.contactEmail}
        </a>{' '}
        or draft your inquiry below to open in your mail client.
      </p>

      {submitted ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 space-y-3">
          <div className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            Message prepared for {SITE_CONFIG.contactEmail}
          </div>
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            Click below to open this pre-filled message in your default email app and send it directly.
          </p>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
              `[RandomPickFlow] ${topic}${name ? ` from ${name}` : ''}`
            )}&body=${encodeURIComponent(message)}`}
            className="inline-flex items-center px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold"
          >
            Open in Email App
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Your Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Optional"
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Topic</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                <option>Feature Suggestion</option>
                <option>Bug Report</option>
                <option>Classroom & Educator Support</option>
                <option>Sponsorship Inquiry</option>
                <option>Privacy Question</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Message</span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
          >
            Prepare Email Message
          </button>
        </form>
      )}
    </LegalShell>
  );
}
