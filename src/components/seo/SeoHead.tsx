import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../../config/site';
import { ToolFaq } from '../../types';
import { trackEvent, trackPageView } from '../../lib/analytics/tracker';
import { useAppStore } from '../../stores/useAppStore';

export interface GenericFaqItem {
  question?: string;
  answer?: string;
  q?: string;
  a?: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  noIndex?: boolean;
  toolSlug?: string;
  faqs?: GenericFaqItem[];
  breadcrumbs?: Array<{ name: string; path: string }>;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  noIndex = false,
  toolSlug,
  faqs,
  breadcrumbs,
}: SeoHeadProps) {
  const { pathname } = useLocation();
  const lastTrackedToolKeyRef = useRef<string | null>(null);

  const breadcrumbsKey = breadcrumbs ? JSON.stringify(breadcrumbs) : '';
  const faqsKey = faqs ? JSON.stringify(faqs) : '';

  useEffect(() => {
    document.title = title;

    const canonicalUrl = `${SITE_CONFIG.url}${pathname === '/' ? '/' : pathname}`;
    const ogImageUrl = `${SITE_CONFIG.url}/og-image.jpg`;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_CONFIG.name);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
    upsertMeta('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
    upsertMeta('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
    upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', `${SITE_CONFIG.name}: ${SITE_CONFIG.tagline}`);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    // Inject structured JSON-LD for FAQPage and BreadcrumbList
    const existingScript = document.getElementById('rpf-route-jsonld');
    if (existingScript) existingScript.remove();

    const parsedBreadcrumbs: Array<{ name: string; path: string }> = breadcrumbsKey
      ? (JSON.parse(breadcrumbsKey) as Array<{ name: string; path: string }>)
      : [];
    const parsedFaqs: GenericFaqItem[] = faqsKey ? (JSON.parse(faqsKey) as GenericFaqItem[]) : [];

    const graph: unknown[] = [
      {
        '@type': 'WebApplication',
        name: title,
        url: canonicalUrl,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        description,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    ];

    if (parsedBreadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: parsedBreadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: `${SITE_CONFIG.url}${b.path}`,
        })),
      });
    }

    if (parsedFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: parsedFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question || faq.q || '',
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer || faq.a || '',
          },
        })),
      });
    }

    const script = document.createElement('script');
    script.id = 'rpf-route-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    document.head.appendChild(script);

    // Emit single sanitized canonical page_view (never transmits query or hash tokens)
    trackPageView(pathname, title);

    const nextToolKey = toolSlug ? `${pathname}::${toolSlug}` : null;
    if (toolSlug && lastTrackedToolKeyRef.current !== nextToolKey) {
      lastTrackedToolKeyRef.current = nextToolKey;
      trackEvent('tool_viewed', { tool: toolSlug });
      if (!pathname.startsWith('/embed/')) {
        useAppStore.getState().recordToolVisit(pathname);
      }
    }
  }, [title, description, noIndex, pathname, toolSlug, faqsKey, breadcrumbsKey]);

  return null;
}
