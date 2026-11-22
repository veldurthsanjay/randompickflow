import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = String(process.env.VITE_SITE_URL || 'https://randompickflow.online').replace(/\/+$/, '');
const DIST_DIR = path.resolve(import.meta.dirname, '..', 'dist');
const ADSENSE_PUBLISHER_REGEX = /^ca-pub-\d{16}$/;
const RAW_PUBLISHER_ID = String(process.env.VITE_ADSENSE_PUBLISHER_ID || '').trim();
const VALID_PUBLISHER_ID = ADSENSE_PUBLISHER_REGEX.test(RAW_PUBLISHER_ID) ? RAW_PUBLISHER_ID : '';

/**
 * Complete catalog of all 21 static routes + dedicated 404 output.
 * Every route receives its own prerendered index.html with:
 * - Unique <title>, <meta name="description">, canonical, OG/Twitter tags (with /og-image.jpg)
 * - Schema.org WebApplication + BreadcrumbList + FAQPage JSON-LD
 * - Real visible semantic HTML inside #root (cleanly replaced when React mounts)
 * - Optional AdSense verification meta tag + dist/ads.txt ONLY when a real ca-pub-XXXXXXXXXXXXXXXX is provided
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'RandomPickFlow | Free Spin the Wheel & Random Picker',
    description:
      'Spin a free customizable wheel online with fair random results, optional weights, smart file import, and full-screen presentation mode.',
    heading: 'Spin the Wheel',
    summary:
      'Pick anything. Decide instantly with fair random results, private file imports, 6 reveal styles, and no sign-up required.',
    highlights: [
      'Fair, unbiased random selection on every spin',
      '6 reveal styles: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight',
      'Smart Import for CSV, TXT, Excel, Word, PDF, public Google Sheets, and photos',
      '10 curated themes, weighted odds, elimination mode, and full-screen presentation mode',
    ],
    faqs: [
      {
        q: 'Is RandomPickFlow truly random and fair?',
        a: 'Yes. Every spin uses your browser’s secure random number generator so every slice gets a fair, unbiased chance.',
      },
      {
        q: 'Do I need an account to save my wheels?',
        a: 'No. You can save, reuse, and export wheels right away without creating an account.',
      },
    ],
  },
  {
    path: '/random-name-picker',
    title: 'Random Name Picker: Pick Fair Winners Instantly | RandomPickFlow',
    description:
      'Free online random name picker with multi-winner draws, no-repeat elimination, smart CSV and Excel import, and Spotlight or Name Shuffle reveals.',
    heading: 'Random Name Picker',
    summary:
      'Pick one or multiple names fairly from lists of any size with automatic removal, duplicate cleanup, and easy exports.',
    highlights: [
      'Pick 1 to 50 unique winners in a single draw',
      'Automatic duplicate cleanup and eliminated-name recovery',
      'Instant Name Shuffle, Spotlight, and Spinning Wheel reveal styles',
    ],
    faqs: [
      {
        q: 'Can I pick multiple unique winners at once?',
        a: 'Yes. Open Draw Rules, set Winners per spin, and keep duplicate winners turned off so every winner is unique.',
      },
    ],
  },
  {
    path: '/random-team-generator',
    title: 'Random Team Generator: Balanced Groups & Captains | RandomPickFlow',
    description:
      'Divide people into balanced random teams or pairs. Assign captains, balance by skill or role, keep selected people together or apart, and export results.',
    heading: 'Random Team Generator',
    summary:
      'Generate balanced random teams with automatic captain picks, skill balancing, keep-together or keep-apart rules, and CSV or PDF exports.',
    highlights: [
      'Split by number of teams or target team size',
      'Keep-together and keep-apart pairing rules',
      'Automatic team captain picks and skill or role balancing',
    ],
    faqs: [
      {
        q: 'Can I balance teams by skill level or role?',
        a: 'Yes. Add a skill or role label for each person and turn on balanced distribution to spread levels evenly across teams.',
      },
    ],
  },
  {
    path: '/random-number-generator',
    title: 'Random Number Generator: Free Custom Range Picker | RandomPickFlow',
    description:
      'Generate fair random whole numbers and decimals online. Supports custom min and max ranges, no-repeat draws, sorting, and CSV export.',
    heading: 'Random Number Generator',
    summary:
      'Generate fair random whole numbers or decimals across custom ranges with no-repeat draws, sorting, and quick presets.',
    highlights: [
      'Supports whole numbers, decimals, and very large ranges with no duplicates',
      'Custom minimum and maximum values, quantity, decimal places, and sorting',
      'One-click copy and CSV export',
    ],
    faqs: [
      {
        q: 'Are unique decimal draws guaranteed to have no duplicates?',
        a: 'Yes. When "Unique numbers only" is enabled, every generated whole number or decimal in your batch is distinct.',
      },
    ],
  },
  {
    path: '/yes-or-no-wheel',
    title: 'Yes or No Wheel: Instant Fair Decision Spinner | RandomPickFlow',
    description:
      'Need a quick answer? Spin our free Yes or No Wheel with equal 50/50 odds, optional Maybe mode, sound effects, and a live result tally.',
    heading: 'Yes or No Wheel',
    summary:
      'Instant 50/50 Yes or No decision spinner with an optional Maybe slice, sound effects, and live session tally.',
    highlights: [
      'Equal 50/50 odds between Yes and No',
      'Optional Yes / No / Maybe mode',
      'Live session tally and keyboard Space shortcut',
    ],
    faqs: [
      {
        q: 'Are Yes and No odds strictly 50/50?',
        a: 'Yes. Both choices carry equal weight and are selected fairly on every spin.',
      },
    ],
  },
  {
    path: '/giveaway-picker',
    title: 'Giveaway Winner Picker: Free Raffle & Contest Draws | RandomPickFlow',
    description:
      'Pick fair giveaway and contest winners with multiple winner slots, reserve backups, bonus ticket weights, duplicate removal, and downloadable draw receipts.',
    heading: 'Giveaway Winner Picker',
    summary:
      'Run fair raffle and contest draws with primary winners, reserve alternates, duplicate removal, and downloadable draw receipts.',
    highlights: [
      'Select primary winners and reserve backup alternates at once',
      'Automatic duplicate removal and optional bonus ticket weights',
      'Downloadable PNG winner cards plus CSV and PDF draw receipts',
    ],
    faqs: [
      {
        q: 'What is included in the downloadable giveaway receipt?',
        a: 'Each receipt lists the draw date and time, total eligible entries, draw settings, winners, backup alternates, and a unique draw reference code.',
      },
    ],
  },
  {
    path: '/random-image-picker',
    title: 'Random Image Picker: Pick Photos Online Free | RandomPickFlow',
    description:
      'Upload your own photos or use starter visual cards to pick a random image fairly.',
    heading: 'Random Image Picker',
    summary:
      'Pick randomly from your own photos, visual menus, flashcards, or starter image cards with spotlight highlight animation.',
    highlights: [
      'Upload PNG, JPG, and WebP photos in bulk',
      'Automatic removal option and spotlight highlight animation',
      'Ready-to-use starter gallery included',
    ],
    faqs: [
      {
        q: 'What image formats are supported?',
        a: 'You can add PNG, JPG, and WebP photos in bulk, rename each card label, and optionally remove picked images automatically between rounds.',
      },
    ],
  },
  {
    path: '/classroom-picker',
    title: 'Classroom Random Picker: Student Fairness Tracker | RandomPickFlow',
    description:
      'Free classroom student picker for teachers. Manage multiple class rosters, track participation, turn on Fairness Mode, assign questions, and present full-screen.',
    heading: 'Classroom Random Picker',
    summary:
      'Teacher-ready student picker with multiple class rosters, Fairness Tracker, absence toggles, question pairing, and distraction-free presentation mode.',
    highlights: [
      'Create, manage and switch between class rosters',
      'Fairness Mode ensures every student is called before anyone repeats',
      'Mark absent students temporarily and pair picks with discussion prompts',
    ],
    faqs: [
      {
        q: 'Can I manage multiple class periods?',
        a: 'Yes. Create separate rosters for each class period, mark absent students, and switch between classes in one click.',
      },
    ],
  },
  {
    path: '/coin-flip',
    title: 'Flip a Coin Online: Fair Virtual Coin Toss | RandomPickFlow',
    description:
      'Flip 1 to 10 virtual coins online with smooth motion, custom Heads and Tails labels, fair 50/50 odds, and live flip tracking.',
    heading: 'Coin Flip',
    summary:
      'Fair 50/50 virtual coin toss supporting 1 to 10 coins at once, custom labels, and live session percentages.',
    highlights: [
      'Flip 1 to 10 coins at once',
      'Custom side labels for quick two-way choices',
      'Live Heads vs. Tails count and percentages',
    ],
    faqs: [
      {
        q: 'How fair is the virtual coin flip?',
        a: 'Each coin flip gives Heads and Tails an exact 50/50 chance.',
      },
    ],
  },
  {
    path: '/dice-roller',
    title: 'Online Dice Roller: D6 & RPG Dice | RandomPickFlow',
    description:
      'Roll fair virtual D4, D6, D8, D10, D12, D20, and D100 dice online. Supports multiple dice, plus or minus modifiers, instant totals, and roll history.',
    heading: 'Dice Roller',
    summary:
      'Roll 3D D4, D6, D8, D10, D12, D20, and D100 dice with quantity controls, modifiers, instant totals, and roll history.',
    highlights: [
      'Full tabletop set: D4, D6, D8, D10, D12, D20, and D100',
      'Roll up to 20 dice with plus or minus modifiers',
      'Instant totals and session roll history',
    ],
    faqs: [
      {
        q: 'Are D20 and D100 rolls unbiased?',
        a: 'Yes. Every face on every die has the exact same chance of being rolled.',
      },
    ],
  },
  {
    path: '/random-letter-generator',
    title: 'Random Letter Generator: A to Z Picker | RandomPickFlow',
    description:
      'Generate random letters from A to Z with vowel or consonant filters, custom excluded letters, no-repeat rounds, and multi-letter draws.',
    heading: 'Random Letter Generator',
    summary:
      'Draw random A to Z letters with vowel and consonant filters, custom exclusions, and no-repeat round tracking for word games and classroom drills.',
    highlights: [
      'Filter All A–Z, Vowels only, or Consonants only',
      'Exclude custom letters and enable no-repeat rounds',
      'Draw 1 to 26 letters at once',
    ],
    faqs: [
      {
        q: 'Can I prevent repeating letters during a Scattergories round?',
        a: 'Yes. Turn on No-Repeat Mode to track used letters until you reset the round.',
      },
    ],
  },
  {
    path: '/random-color-picker',
    title: 'Random Color Picker & Palette Generator | RandomPickFlow',
    description:
      'Generate random colors and 5-swatch palettes with one-click HEX, RGB, and HSL copy, swatch locking, text contrast checks, and CSS export.',
    heading: 'Random Color Picker',
    summary:
      'Generate random colors and palettes with HEX, RGB, and HSL copy, lockable swatches, text contrast checks, and CSS export.',
    highlights: [
      'Lock favorite swatches while refreshing the rest of the palette',
      'One-click HEX, RGB, and HSL clipboard copy',
      'Live light and dark text contrast checks and CSS export',
    ],
    faqs: [
      {
        q: 'Does the color picker show text readability scores?',
        answer: 'Yes. Every swatch displays its contrast score against both white and dark text.',
      },
    ],
  },
  {
    path: '/random-date-generator',
    title: 'Random Date Generator: Custom Range & Day Filters | RandomPickFlow',
    description:
      'Generate random dates between any start and end date. Filter for weekdays, weekends, or specific days of the week, prevent duplicates, and export to CSV.',
    heading: 'Random Date Generator',
    summary:
      'Pick random calendar dates across any range with weekday and weekend filters, leap-year accuracy, sorting, and CSV export.',
    highlights: [
      'Accurate leap-year calendar date selection',
      'Filter by weekdays, weekends, or specific days of the week',
      'Unique date mode, sorting, and CSV export',
    ],
    faqs: [
      {
        q: 'Does it handle leap years accurately?',
        a: 'Yes. February 29 is included accurately whenever your range spans a leap year.',
      },
    ],
  },
  {
    path: '/pickflow',
    title: 'PickFlow Builder: Visual Random Selection Workflows | RandomPickFlow',
    description:
      'Automate multi-step selection workflows: import participants, remove duplicates, pick finalists, split into teams, choose captains, and export results.',
    heading: 'PickFlow Builder',
    summary:
      'Connect import, filter, remove duplicates, random pick, team generation, captain picks, random assignment, and export steps into reusable workflows.',
    highlights: [
      'Chain multi-step draws with clear results at every step',
      'Automatically updates later steps when your starting list changes',
      'Save custom workflows for reuse and export CSV, JSON, or PDF summaries',
    ],
    faqs: [
      {
        q: 'What can I automate with PickFlow Builder?',
        a: 'You can import a participant list, remove duplicates, pick finalists, split them into balanced teams, choose captains, and export the final output in one click.',
      },
    ],
  },
  {
    path: '/templates',
    title: 'Wheel Templates Library: Ready-to-Spin Presets | RandomPickFlow',
    description:
      'Browse 12 curated spin-the-wheel templates for dinner choices, classroom questions, team icebreakers, giveaways, study topics, and daily decisions.',
    heading: 'Wheel Templates Library',
    summary:
      'Launch 12 ready-to-spin wheel templates directly into RandomPickFlow with one click.',
    highlights: [
      'Classroom, Events, Social, Work, Lifestyle, and Fitness templates',
      'One-click launch directly into Spin the Wheel',
    ],
  },
  {
    path: '/saved-wheels',
    title: 'My Saved Wheels | RandomPickFlow',
    description:
      'Manage your saved RandomPickFlow wheels, duplicate favorites, and back up or restore your wheel lists.',
    heading: 'My Saved Wheels',
    summary:
      'Open, rename, duplicate, or export backups of your saved wheels anytime.',
    noIndex: true,
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | RandomPickFlow',
    description:
      'Read how RandomPickFlow keeps your lists private in your browser and handles optional analytics and advertising preferences.',
    heading: 'Privacy Policy',
    summary:
      'Plain-language privacy policy explaining how your lists, imported files, and optional share links stay private.',
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service | RandomPickFlow',
    description:
      'Terms of service for using RandomPickFlow’s free online random picker tools, wheels, and workflow builder.',
    heading: 'Terms of Service',
    summary: 'Terms governing use of RandomPickFlow free online random picker tools.',
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy | RandomPickFlow',
    description:
      'Learn how RandomPickFlow uses essential browser storage and optional consent-controlled cookies.',
    heading: 'Cookie Policy',
    summary: 'Details on essential browser storage and optional analytics and advertising preferences.',
  },
  {
    path: '/about',
    title: 'About RandomPickFlow | Free Random Picker Platform',
    description:
      'Learn about RandomPickFlow’s privacy-friendly design, fair random selection, and free suite of 14 picker tools.',
    heading: 'About RandomPickFlow',
    summary: 'Built for teachers, creators, teams, and everyday decision-makers who want fast, fair, free random picker tools.',
  },
  {
    path: '/contact',
    title: 'Contact | RandomPickFlow',
    description:
      'Contact the RandomPickFlow team for feedback, accessibility reports, or partnership inquiries.',
    heading: 'Contact RandomPickFlow',
    summary: 'Get in touch with questions, bug reports, sponsorship inquiries, or accessibility feedback.',
  },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildStaticSemanticShell(route) {
  const navLinks = PUBLIC_ROUTES.filter(
    (r) =>
      !r.noIndex &&
      r.path !== '/privacy-policy' &&
      r.path !== '/terms-of-service' &&
      r.path !== '/cookie-policy' &&
      r.path !== '/contact'
  )
    .map((r) => `<li><a href="${escapeHtml(r.path)}">${escapeHtml(r.heading)}</a></li>`)
    .join('');

  const highlightsHtml =
    Array.isArray(route.highlights) && route.highlights.length > 0
      ? `<section aria-label="Key capabilities"><h2>Key capabilities</h2><ul>${route.highlights
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul></section>`
      : '';

  const faqHtml =
    Array.isArray(route.faqs) && route.faqs.length > 0
      ? `<section aria-label="Frequently asked questions"><h2>Frequently asked questions</h2><dl>${route.faqs
          .map((f) => `<dt>${escapeHtml(f.q)}</dt><dd>${escapeHtml(f.a || f.answer || '')}</dd>`)
          .join('')}</dl></section>`
      : '';

  return (
    `<div id="root">` +
    `<div style="max-width:960px;margin:0 auto;padding:24px 16px;font-family:'Plus Jakarta Sans',system-ui,sans-serif">` +
    `<header><a href="/"><strong>RandomPickFlow</strong></a> · Pick anything. Decide instantly.</header>` +
    `<main>` +
    `<h1>${escapeHtml(route.heading)}</h1>` +
    `<p>${escapeHtml(route.summary)}</p>` +
    highlightsHtml +
    faqHtml +
    `<nav aria-label="All RandomPickFlow Tools"><h2>Explore RandomPickFlow Tools</h2><ul>${navLinks}</ul></nav>` +
    `</main>` +
    `<footer><p>RandomPickFlow · Free, fast, and fair random picker tools.</p></footer>` +
    `</div>` +
    `</div>`
  );
}

function renderHtml(template, route) {
  const canonicalUrl = route.is404
    ? `${SITE_URL}/404`
    : `${SITE_URL}${route.path === '/' ? '/' : route.path}`;
  const ogImageUrl = `${SITE_URL}/og-image.jpg`;
  const robots = route.noIndex || route.is404 ? 'noindex, nofollow' : 'index, follow';

  const graph = [
    {
      '@type': 'WebApplication',
      name: route.title,
      url: canonicalUrl,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      description: route.description,
      image: ogImageUrl,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement:
        route.path === '/'
          ? [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }]
          : [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: route.heading, item: canonicalUrl },
            ],
    },
  ];

  if (Array.isArray(route.faqs) && route.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: route.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a || faq.answer || '',
        },
      })),
    });
  }

  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n    <meta name="robots" content="${robots}" />` +
      (VALID_PUBLISHER_ID
        ? `\n    <meta name="google-adsense-account" content="${escapeHtml(VALID_PUBLISHER_ID)}" />`
        : '')
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`
  );
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${jsonLd}</script>`
  );

  // Inject real visible semantic HTML inside #root for crawlers and instant document semantics.
  // React 19 createRoot(#root).render(<App />) cleanly replaces this fallback on client mount.
  html = html.replace('<div id="root"></div>', buildStaticSemanticShell(route));

  return html;
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Expected built dist/index.html at ${indexHtmlPath}`);
  }
  const template = fs.readFileSync(indexHtmlPath, 'utf8');

  let generatedCount = 0;
  for (const route of PUBLIC_ROUTES) {
    const html = renderHtml(template, route);
    if (route.path === '/') {
      fs.writeFileSync(indexHtmlPath, html, 'utf8');
    } else {
      const routeDir = path.join(DIST_DIR, route.path.replace(/^\/+/, ''));
      fs.mkdirSync(routeDir, { recursive: true });
      fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
    }
    generatedCount++;
  }

  // Generate true static 404.html for static hosts (Cloudflare Pages, Vercel, Netlify, Nginx)
  const notFoundHtml = renderHtml(template, {
    path: '/404',
    title: 'Page Not Found | RandomPickFlow',
    description:
      'The page you requested could not be found on RandomPickFlow. Explore our free random picker tools instead.',
    heading: 'Page Not Found',
    summary:
      'The requested page does not exist. Return to RandomPickFlow to use our 14 free random picker tools.',
    noIndex: true,
    is404: true,
  });
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');

  // Generate dist/ads.txt ONLY when a real verified Google AdSense publisher ID is provided
  const adsTxtPath = path.join(DIST_DIR, 'ads.txt');
  if (VALID_PUBLISHER_ID) {
    const pubAccount = VALID_PUBLISHER_ID.replace(/^ca-/, '');
    fs.writeFileSync(adsTxtPath, `google.com, ${pubAccount}, DIRECT, f08c47fec0942fa0\n`, 'utf8');
    console.log(`[prerender] Generated dist/ads.txt for ${pubAccount}`);
  } else if (fs.existsSync(adsTxtPath)) {
    fs.unlinkSync(adsTxtPath);
  }

  console.log(
    `[prerender] Generated ${generatedCount} static route HTML files + dist/404.html in ${DIST_DIR}`
  );
}

main();
