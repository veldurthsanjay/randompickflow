import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ToolMeta } from '../../types';
import { TOOLS } from '../../config/tools';
import { AdSlot } from '../ads/AdSlot';
import { ToolDiscoveryCard } from '../tools/ToolDiscoveryCard';
import { RelatedToolsCarousel } from '../tools/RelatedToolsCarousel';
import { EmbedCodeSection } from '../share/EmbedCodeSection';
import { useAppStore } from '../../stores/useAppStore';

interface ToolContentSectionProps {
  tool: ToolMeta;
  showAllToolsExplorer?: boolean;
}

export function ToolContentSection({ tool, showAllToolsExplorer = false }: ToolContentSectionProps) {
  const { presentationMode } = useAppStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (presentationMode) return null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-12 space-y-16">
      {/* Approved Ad Placement: strictly below the complete interactive tool workspace */}
      <AdSlot placement="below-workspace" />

      {/* Overview & How to use */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            How to use {tool.name}
          </h2>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
            {tool.intro}
          </p>
        </div>
        <div className="lg:col-span-7">
          <ol className="space-y-4">
            {tool.howToSteps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0"
              >
                <span className="font-mono text-sm font-semibold text-violet-700 dark:text-violet-400 tabular-nums shrink-0 mt-0.5">
                  0{idx + 1}.
                </span>
                <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Practical Use Cases */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Practical use cases
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tool.useCases.map((uc) => (
            <div
              key={uc.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{uc.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{uc.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Approved Ad Placement: between educational sections */}
      <AdSlot placement="content-mid" />

      {/* Explore All Picker Tools (optional explorer) */}
      {showAllToolsExplorer && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Explore all picker tools
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Every tool delivers fair random results with no sign-up required.
              </p>
            </div>
            <Link
              to="/pickflow"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open PickFlow Builder</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {TOOLS.filter((t) => t.path !== '/').map((item) => (
              <ToolDiscoveryCard key={item.id} tool={item} />
            ))}
          </div>
        </section>
      )}

      {/* Embeddable Widget (for supported public tools) */}
      <EmbedCodeSection toolSlug={tool.slug} toolName={tool.name} />

      {/* FAQs */}
      <section className="space-y-5 max-w-3xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
          {tool.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed pr-6">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Tools Horizontal Carousel (all 13 other tools) */}
      <RelatedToolsCarousel currentSlug={tool.slug} />

      <AdSlot placement="below-recommendations" />
    </div>
  );
}
