import { getLanguageMeta, SiteLanguageCode } from './languages';

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();
let activeObserver: MutationObserver | null = null;
let isApplying = false;

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'NOSCRIPT', 'SVG']);
const ATTR_SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT', 'SVG']);
const TRANSLATABLE_ATTRS = ['aria-label', 'title', 'placeholder'] as const;

function shouldSkipNode(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent) return true;
  if (SKIP_TAGS.has(parent.tagName)) return true;
  if (parent.closest('[data-no-translate="true"]')) return true;
  return false;
}

function shouldSkipElement(el: Element): boolean {
  if (ATTR_SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest('[data-no-translate="true"]')) return true;
  return false;
}

function translateString(raw: string, dict: Record<string, string>): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  const idx = raw.indexOf(trimmed);
  const leading = raw.slice(0, idx);
  const trailing = raw.slice(idx + trimmed.length);

  if (dict[trimmed]) {
    return `${leading}${dict[trimmed]}${trailing}`;
  }

  // Handle "Entries (" / "History (" / "Theme:" / "Holiday 2026–2027:" trailing punctuation
  const suffixMatch = trimmed.match(/^(.*?)(\s*[\(:]+)$/);
  if (suffixMatch && dict[suffixMatch[1].trim()]) {
    return `${leading}${dict[suffixMatch[1].trim()]}${suffixMatch[2]}${trailing}`;
  }

  // Handle "How to use <Tool>" pattern cleanly
  if (trimmed.startsWith('How to use ') && dict['How to use']) {
    const rest = trimmed.slice('How to use '.length);
    const translatedRest = dict[rest] || rest;
    return `${leading}${dict['How to use']} ${translatedRest}${trailing}`;
  }

  // Case-insensitive exact match fallback
  const lower = trimmed.toLowerCase();
  for (const [k, v] of Object.entries(dict)) {
    if (k.toLowerCase() === lower) {
      return `${leading}${v}${trailing}`;
    }
  }

  return raw;
}

function translateElementAttributes(
  el: Element,
  lang: SiteLanguageCode,
  dict: Record<string, string> | null
) {
  if (shouldSkipElement(el)) return;
  let origRecord = originalAttrMap.get(el);
  if (!origRecord) {
    origRecord = {};
    originalAttrMap.set(el, origRecord);
  }

  for (const attr of TRANSLATABLE_ATTRS) {
    const current = el.getAttribute(attr);
    if (current === null) continue;
    if (origRecord[attr] === undefined) {
      origRecord[attr] = current;
    }
    const orig = origRecord[attr];
    if (lang === 'en' || !dict) {
      if (current !== orig) el.setAttribute(attr, orig);
    } else {
      const nextVal = translateString(orig, dict);
      if (current !== nextVal) el.setAttribute(attr, nextVal);
    }
  }
}

function walkAndTranslate(root: Node, lang: SiteLanguageCode, dict: Record<string, string> | null) {
  if (typeof document === 'undefined') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    nodes.push(cur as Text);
  }

  for (const node of nodes) {
    if (shouldSkipNode(node)) continue;
    let orig = originalTextMap.get(node);
    if (orig === undefined) {
      orig = node.nodeValue ?? '';
      originalTextMap.set(node, orig);
    }
    if (lang === 'en' || !dict) {
      if (node.nodeValue !== orig) node.nodeValue = orig;
    } else {
      const nextVal = translateString(orig, dict);
      if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
    }
  }

  if (root instanceof Element || root instanceof Document) {
    const base = root instanceof Document ? root.body : root;
    if (base) {
      translateElementAttributes(base, lang, dict);
      const all = base.querySelectorAll('[aria-label],[title],[placeholder]');
      all.forEach((el) => translateElementAttributes(el, lang, dict));
    }
  }
}

export async function applySiteLanguage(lang: SiteLanguageCode): Promise<void> {
  if (typeof document === 'undefined') return;
  const meta = getLanguageMeta(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = meta.dir;

  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }

  let dict: Record<string, string> | null = null;
  if (lang !== 'en') {
    const mod = await import('./dictionaries');
    dict = mod.UI_TRANSLATIONS[lang] || null;
  }

  isApplying = true;
  try {
    walkAndTranslate(document.body, lang, dict);
  } finally {
    isApplying = false;
  }

  if (lang !== 'en' && dict && typeof MutationObserver !== 'undefined') {
    activeObserver = new MutationObserver((mutations) => {
      if (isApplying) return;
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          const t = m.target as Text;
          if (!shouldSkipNode(t)) {
            originalTextMap.set(t, t.nodeValue ?? '');
          }
        }
      }
      isApplying = true;
      try {
        walkAndTranslate(document.body, lang, dict);
      } finally {
        isApplying = false;
      }
    });
    activeObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
}
