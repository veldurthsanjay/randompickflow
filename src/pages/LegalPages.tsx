import { ReactNode, useState } from 'react';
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
  return (
    <LegalShell
      title="Privacy Policy"
      description="How RandomPickFlow handles local browser storage, imported files, classroom lists, and consent-based analytics."
      path="/privacy-policy"
    >
      <p>
        RandomPickFlow is built to keep your data on your own device. Core picker tools, including Spin the Wheel, Random Team Generator, Classroom Random Picker, Smart Import, and PickFlow Builder, run directly inside your web browser with no account required.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">1. Browser Storage & Imported Files</h2>
      <p>
        Your wheel entries, saved wheels, style presets, classroom rosters, student participation counts, and PickFlow workflows are saved privately in your browser. Files imported through Smart Import (such as CSV, Excel, Word, PDF, or images) are read directly on your device and are never uploaded to RandomPickFlow servers.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">2. Student & Participant Privacy</h2>
      <p>
        RandomPickFlow never sends participant names, student rosters, or uploaded file contents to analytics or advertising services. When you choose to create a shareable wheel link, your entries are stored inside the link fragment so they are not sent to our servers, and only after you confirm that no private personal information is included.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">3. Google Analytics 4 & Consent Management</h2>
      <p>
        RandomPickFlow uses Google Analytics 4 (GA4) with measurement ID G-WPN3141XBC to measure aggregate, anonymous tool usage and improve site reliability. Google Analytics operates under Google Basic Consent Mode:
      </p>
      <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
        <li>
          <strong>Basic Consent Mode:</strong> No analytics scripts (gtag.js) are loaded and no tracking cookies or network pings are initiated until you explicitly grant analytics consent.
        </li>
        <li>
          <strong>Rejection & Revocation:</strong> If you decline or revoke analytics consent, the gtag script is not loaded, existing tracking is disabled immediately via the Google Analytics opt-out property (ga-disable), and consent state is set to denied.
        </li>
        <li>
          <strong>Sanitized Route Tracking:</strong> Page views track strictly sanitized canonical pathnames. All query parameters (such as ?wheel=...) and URL hash fragments are stripped before transmission to prevent accidental data leaks.
        </li>
        <li>
          <strong>Anonymous Custom Events:</strong> Custom events (such as wheel spins, name picks, team generation, number generation, dice rolls, coin flips, giveaway draws, template loading, tool usage, wheel saving, result exports, and PickFlow completions) transmit only high-level parameters like tool type, reveal style, entry count, and export format. Participant names, student rosters, uploaded files, and custom wheel entries are never sent.
        </li>
        <li>
          <strong>No Advertising Personalization:</strong> Advertising personalization signals and ad-related tracking remain disabled.
        </li>
      </ul>
      <p>
        You can review or change your privacy choices at any time using the Privacy & Cookie Settings link in the footer.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">4. Google AdSense & Third-Party Advertising Disclosures</h2>
      <p>
        To keep RandomPickFlow free for educators, teams, and individuals, we are preparing to support unobtrusive online advertising via Google AdSense. In compliance with Google AdSense program policies, we disclose the following terms regarding third-party advertising cookies and data practices:
      </p>
      <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
        <li>
          <strong>Third-Party Vendor Cookies:</strong> Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to RandomPickFlow or other websites on the Internet.
        </li>
        <li>
          <strong>Google Advertising Cookies:</strong> Google's use of advertising cookies enables it and its partners to serve ads to users based on their visits to RandomPickFlow and/or other sites across the Internet.
        </li>
        <li>
          <strong>User Opt-Out Options:</strong> You may opt out of personalized advertising by visiting{' '}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            Google Ads Settings
          </a>{' '}
          or{' '}
          <a
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            Google My Ad Center
          </a>
          . Alternatively, you can opt out of a third-party vendor's use of cookies for personalized advertising by visiting{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            AboutAds.info Choices
          </a>{' '}
          or the{' '}
          <a
            href="https://optout.networkadvertising.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            Network Advertising Initiative opt-out page
          </a>
          .
        </li>
        <li>
          <strong>EEA, UK & Switzerland Consent Compliance:</strong> For visitors residing in the European Economic Area (EEA), the United Kingdom, or Switzerland, RandomPickFlow adheres to Google's EU User Consent Policy. When advertising is active, consent is managed using an IAB Europe Transparency and Consent Framework (TCF v2.2) certified Consent Management Platform (CMP) provided via Google AdSense Privacy & messaging.
        </li>
        <li>
          <strong>Strict Placement Rules:</strong> Advertisements are strictly prohibited from overlaying or interfering with interactive picker components, including the spinning wheel canvas, spin/draw buttons, input textareas, winner announcement dialogs, fullscreen mode, and presentation mode.
        </li>
        <li>
          <strong>Current Advertising State:</strong> Third-party advertisements are currently disabled on this site and will remain unrendered until Google AdSense approval and authorized publisher unit configuration.
        </li>
      </ul>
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
      description="Details on essential local storage, optional analytics cookies, and advertisement consent on RandomPickFlow."
      path="/cookie-policy"
    >
      <p>
        RandomPickFlow keeps cookie usage minimal by using standard browser storage for core features.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">Categories Used</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Essential Storage:</strong> Saves your light or dark theme preference, privacy choices, saved wheels, classroom rosters, and PickFlow workflows.
        </li>
        <li>
          <strong>Product Analytics (Optional):</strong> Only active if you opt in. Measures aggregate feature usage and visited pages without collecting participant names or shared wheel lists.
        </li>
        <li>
          <strong>Advertising (Optional):</strong> Only active when advertising is enabled and you grant permission. Third-party vendors, including Google, use cookies to serve ads based on prior visits to this or other websites. You can manage personalized ad settings at{' '}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            Google Ads Settings
          </a>{' '}
          or{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
          >
            AboutAds.info
          </a>
          . Advertisements stay outside tool controls, fullscreen views, presentation mode, and winner popups. In regions requiring certified consent (EEA, UK, and Switzerland), an IAB TCF v2.2 certified consent platform manages vendor permissions alongside your local preferences.
        </li>
      </ul>
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setConsentModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
        >
          Manage Privacy & Cookie Preferences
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
