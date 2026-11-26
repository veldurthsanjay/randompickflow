import { Link } from 'react-router-dom';
import { SeasonalToolMeta, getSeasonalToolByPath } from '../../config/seasonal';
import { TOOLS } from '../../config/tools';

interface SeasonalToolContentSectionProps {
  tool: SeasonalToolMeta;
}

export function SeasonalToolContentSection({ tool }: SeasonalToolContentSectionProps) {
  // Resolve related tools from both seasonal and standard tools
  const relatedTools = tool.relatedSlugs
    .map((slug) => {
      const seasonal = getSeasonalToolByPath(`/${slug}`);
      if (seasonal) {
        return {
          name: seasonal.name,
          path: seasonal.path,
          desc: seasonal.tagline,
        };
      }
      const standard = TOOLS.find((t) => t.slug === slug);
      if (standard) {
        return {
          name: standard.name,
          path: standard.path,
          desc: standard.seoDescription,
        };
      }
      return null;
    })
    .filter(Boolean) as Array<{ name: string; path: string; desc: string }>;

  return (
    <article className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-slate-200 dark:border-slate-800 space-y-12">
      {/* Intro Header */}
      <div className="max-w-3xl space-y-3">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
          {tool.badge}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          About {tool.name}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {tool.intro}
        </p>
      </div>

      {/* Instructions */}
      <section aria-labelledby="instructions-heading" className="space-y-4">
        <h3 id="instructions-heading" className="text-xl font-bold text-slate-900 dark:text-slate-100">
          How to use {tool.name}
        </h3>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0">
          {tool.howToSteps.map((step, idx) => (
            <li
              key={idx}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 flex items-start gap-3"
            >
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-violet-600 text-white text-xs font-bold shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Practical Use Cases */}
      <section aria-labelledby="usecases-heading" className="space-y-4">
        <h3 id="usecases-heading" className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Practical Examples &amp; Use Cases
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tool.useCases.map((uc, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-2"
            >
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {uc.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {uc.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Key Capabilities */}
      <section aria-labelledby="capabilities-heading" className="space-y-4">
        <h3 id="capabilities-heading" className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Key Capabilities &amp; Features
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 list-none p-0">
          {tool.capabilities.map((cap, idx) => (
            <li
              key={idx}
              className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 shrink-0" />
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-4">
          <h3 id="related-heading" className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Related Random Picker &amp; Seasonal Tools
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((rel, idx) => (
              <Link
                key={idx}
                to={rel.path}
                className="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-violet-500 transition-all flex flex-col justify-between"
              >
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                    {rel.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1">
                    {rel.desc}
                  </p>
                </div>
                <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 mt-3 inline-flex items-center gap-1 group-hover:underline">
                  Open Tool →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      {tool.faqs.length > 0 && (
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h3 id="faq-heading" className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h3>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="space-y-1.5">
                <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {faq.q}
                </dt>
                <dd className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {faq.a}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </article>
  );
}
