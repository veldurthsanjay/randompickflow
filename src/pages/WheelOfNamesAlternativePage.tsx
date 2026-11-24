import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileSpreadsheet,
  Layers,
  Lock,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { AdSlot } from '../components/ads/AdSlot';
import { ToolFaq } from '../types';

interface ComparisonRow {
  feature: string;
  category: string;
  randomPickFlow: string;
  wheelOfNames: string;
  pickerWheel: string;
  highlight?: boolean;
}

const COMPARISON_FEATURES: ComparisonRow[] = [
  {
    feature: 'Reveal Modes',
    category: 'Presentation & Excitement',
    randomPickFlow: '6 modes: Wheel, Mystery Box, Slot Machine, Card Flip, Shuffle, Spotlight',
    wheelOfNames: '1 mode: Spinning Wheel only',
    pickerWheel: '1 mode: Spinning Wheel only',
    highlight: true,
  },
  {
    feature: 'Smart Document Import',
    category: 'Ease of Setup',
    randomPickFlow: 'CSV, TXT, Excel (.xlsx), Word (.docx), PDF, Google Sheets, OCR Photos',
    wheelOfNames: 'Plain text & Google Sheets',
    pickerWheel: 'Plain text only',
    highlight: true,
  },
  {
    feature: 'Team & Group Generator',
    category: 'Decision Capabilities',
    randomPickFlow: 'Built-in balanced teams by role/skill, captain selection & pairing rules',
    wheelOfNames: 'Not available',
    pickerWheel: 'Separate basic tool',
    highlight: true,
  },
  {
    feature: 'Multi-Step Workflows (PickFlow)',
    category: 'Decision Capabilities',
    randomPickFlow: 'Chain selection steps (Draw Winner → Form Teams → Assign Captains → Export)',
    wheelOfNames: 'Not available',
    pickerWheel: 'Not available',
    highlight: true,
  },
  {
    feature: 'Classroom Fairness Tracking',
    category: 'Classroom & Fairness',
    randomPickFlow: 'Fairness Mode tracks pick frequency so every student is called equitably',
    wheelOfNames: 'Basic slice elimination only',
    pickerWheel: 'Basic elimination only',
  },
  {
    feature: 'Question Banks & Prompts',
    category: 'Classroom & Fairness',
    randomPickFlow: 'Pair chosen names with random discussion prompts or quiz questions',
    wheelOfNames: 'Not available',
    pickerWheel: 'Not available',
  },
  {
    feature: 'Account Requirement',
    category: 'Privacy & Convenience',
    randomPickFlow: 'Zero sign-up required; all lists stored privately on your device',
    wheelOfNames: 'Account needed for cloud wheel saves',
    pickerWheel: 'Account needed for cloud wheel saves',
    highlight: true,
  },
  {
    feature: 'Giveaway & Raffle Receipts',
    category: 'Verification & Transparency',
    randomPickFlow: 'Downloadable PDF receipts with timestamp, primary & backup winners',
    wheelOfNames: 'Basic winner modal text',
    pickerWheel: 'Basic winner modal text',
  },
  {
    feature: 'Weighted Odds Transparency',
    category: 'Fairness & Probability',
    randomPickFlow: 'Visual slice proportional scaling + clear on-wheel weighted indicators',
    wheelOfNames: 'Basic weight scaling',
    pickerWheel: 'Basic weight scaling',
  },
  {
    feature: 'Export Options',
    category: 'Output & Sharing',
    randomPickFlow: 'CSV, PDF reports, PNG Winner Cards, clipboard formatted text',
    wheelOfNames: 'Copy to clipboard / basic text',
    pickerWheel: 'Copy to clipboard',
  },
];

const ALTERNATIVE_FAQS: ToolFaq[] = [
  {
    question: 'Is RandomPickFlow affiliated with Wheel of Names or Picker Wheel?',
    answer:
      'No. RandomPickFlow is an independent, free random decision-making platform built from the ground up to offer modern reveal styles, multi-format file import, and multi-step PickFlow workflows.',
  },
  {
    question: 'Can I import my existing lists from Wheel of Names into RandomPickFlow?',
    answer:
      'Yes. Simply copy your list of names from Wheel of Names and paste them into RandomPickFlow’s entry list. You can also export your list to a CSV, TXT, Excel (.xlsx), Word (.docx), or PDF file and import it directly using our built-in Smart Import tool.',
  },
  {
    question: 'Do I need an account to save wheels or create teams?',
    answer:
      'No. RandomPickFlow requires no accounts, passwords, or subscriptions. Your custom wheels, rosters, style presets, and workflows are saved securely in your web browser, keeping your data entirely on your device.',
  },
  {
    question: 'What reveal animations are available besides the spinning wheel?',
    answer:
      'RandomPickFlow provides 6 distinct reveal modes: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight. You can switch between them with one click without re-entering your participant list.',
  },
  {
    question: 'How does RandomPickFlow support teachers compared to Wheel of Names?',
    answer:
      'RandomPickFlow features a dedicated Classroom Mode with Participation Fairness tracking. It remembers how many times each student has been selected, prioritizes students called fewer times, allows one-click absence toggling, and can automatically pair students with question bank discussion prompts.',
  },
];

export function WheelOfNamesAlternativePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Wheel of Names Alternative: Feature Comparison & Migration | RandomPickFlow"
        description="Looking for a Wheel of Names alternative? Compare RandomPickFlow vs Wheel of Names and Picker Wheel: 6 reveal styles, PDF/Word/Excel import, teams, and zero login."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Wheel of Names Alternative', path: '/wheel-of-names-alternative' },
        ]}
        faqs={ALTERNATIVE_FAQS}
      />

      <article className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-16">
        {/* Hero Header */}
        <header className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300 border border-violet-200 dark:border-violet-900/50">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Honest Competitor Comparison</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            The Modern Wheel of Names Alternative
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Looking for a better, more flexible wheel spinner? RandomPickFlow builds on everything you expect from tools like Wheel of Names and Picker Wheel—then adds 6 exciting reveal styles, multi-format file import (PDF, Excel, Word), balanced team generation, and strict device-only privacy.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <span>Spin the Wheel Online</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/random-name-picker"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Try Random Name Picker</span>
            </Link>
          </div>
        </header>

        {/* Feature Comparison Table */}
        <section aria-labelledby="comparison-table-heading" className="space-y-6">
          <div className="space-y-1">
            <h2 id="comparison-table-heading" className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              RandomPickFlow vs. Wheel of Names vs. Picker Wheel
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              An objective, side-by-side feature comparison to help you choose the right random picker tool for your needs.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <th scope="col" className="p-4 sm:px-6">Feature</th>
                  <th scope="col" className="p-4 sm:px-6 text-violet-700 dark:text-violet-400 font-bold bg-violet-50/60 dark:bg-violet-950/30">
                    RandomPickFlow
                  </th>
                  <th scope="col" className="p-4 sm:px-6">Wheel of Names</th>
                  <th scope="col" className="p-4 sm:px-6">Picker Wheel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px] text-slate-600 dark:text-slate-300">
                {COMPARISON_FEATURES.map((row, idx) => (
                  <tr
                    key={idx}
                    className={row.highlight ? 'bg-violet-50/20 dark:bg-violet-950/10' : undefined}
                  >
                    <td className="p-4 sm:px-6 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.feature}
                    </td>
                    <td className="p-4 sm:px-6 font-medium text-slate-900 dark:text-slate-100 bg-violet-50/40 dark:bg-violet-950/20">
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{row.randomPickFlow}</span>
                      </div>
                    </td>
                    <td className="p-4 sm:px-6 text-slate-600 dark:text-slate-400">
                      {row.wheelOfNames}
                    </td>
                    <td className="p-4 sm:px-6 text-slate-600 dark:text-slate-400">
                      {row.pickerWheel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Ad Placement: mid-page */}
        <AdSlot placement="content-mid" />

        {/* Why Users Switch */}
        <section aria-labelledby="why-switch-heading" className="space-y-6">
          <h2 id="why-switch-heading" className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Why Creators, Educators & Teams Switch to RandomPickFlow
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                6 Exciting Reveal Styles
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                A spinning wheel is fun, but sometimes you need variety. Switch to Mystery Box for anticipation, Slot Machine for gaming events, Card Flip for prize draws, or Name Shuffle for lightning-fast standup picks.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Multi-Format Smart Import
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Never re-type names or wrestle with formatting. Import directly from CSV, Excel (.xlsx), Word (.docx), PDF files, or photos of handwritten lists with automatic text recognition.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Balanced Teams & Captains
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Wheel of Names stops at picking single names. RandomPickFlow seamlessly divides your rosters into balanced teams by role, designates fair team captains, and enforces keep-together or keep-apart rules.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Private by Default
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Your lists, student rosters, and files are processed strictly inside your web browser. No accounts required, no database storage, and no tracking of participant names or personal information.
              </p>
            </div>
          </div>
        </section>

        {/* 30-Second Migration Guide */}
        <section aria-labelledby="migration-guide-heading" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-6 sm:p-8 space-y-4">
          <h2 id="migration-guide-heading" className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            How to Switch from Wheel of Names in 30 Seconds
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            <li className="space-y-2">
              <span className="font-mono text-sm font-bold text-violet-700 dark:text-violet-400">Step 01.</span>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Copy your list</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Select and copy your existing names or entries from Wheel of Names, a spreadsheet, or a document.
              </p>
            </li>
            <li className="space-y-2">
              <span className="font-mono text-sm font-bold text-violet-700 dark:text-violet-400">Step 02.</span>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Paste or drag into RandomPickFlow</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Paste directly into the Entries list on our homepage, or click Smart Import to drop a PDF, Word, or Excel file.
              </p>
            </li>
            <li className="space-y-2">
              <span className="font-mono text-sm font-bold text-violet-700 dark:text-violet-400">Step 03.</span>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Spin, shuffle, or build teams</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Choose your reveal mode, assign weights if needed, and start picking with zero sign-up or delay.
              </p>
            </li>
          </ol>
        </section>

        {/* FAQ Section */}
        <section aria-labelledby="alternative-faqs-heading" className="space-y-6">
          <div className="space-y-1">
            <h2 id="alternative-faqs-heading" className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Common questions about migrating to and using RandomPickFlow as a Wheel of Names alternative.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 divide-y divide-slate-100 dark:divide-slate-800/80">
            {ALTERNATIVE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="p-5 sm:p-6 space-y-2">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between text-left gap-4 font-semibold text-slate-900 dark:text-slate-100 hover:text-violet-700 dark:hover:text-violet-400 transition-colors cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-violet-600' : 'text-slate-400'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 pt-1">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </article>
    </>
  );
}
