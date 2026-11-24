import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = String(process.env.VITE_SITE_URL || 'https://randompickflow.online').replace(/\/+$/, '');
const DIST_DIR = path.resolve(import.meta.dirname, '..', 'dist');
const ADSENSE_PUBLISHER_REGEX = /^ca-pub-\d{16}$/;
const RAW_PUBLISHER_ID = String(
  process.env.VITE_ADSENSE_PUBLISHER_ID || 'ca-pub-7206665019755267'
).trim();
const VALID_PUBLISHER_ID = ADSENSE_PUBLISHER_REGEX.test(RAW_PUBLISHER_ID) ? RAW_PUBLISHER_ID : '';

/**
 * Complete catalog of all 22 static routes + dedicated 404 output.
 * Every route receives its own prerendered index.html with:
 * - Unique <title>, <meta name="description">, canonical, OG/Twitter tags (with /og-image.jpg)
 * - Schema.org WebApplication + BreadcrumbList + FAQPage JSON-LD
 * - Real visible semantic HTML inside #root (cleanly replaced when React mounts)
 * - Optional AdSense verification meta tag + dist/ads.txt ONLY when a real ca-pub-XXXXXXXXXXXXXXXX is provided
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'Spin the Wheel Online: Free Custom Wheel Spinner & Random Wheel Spinner | RandomPickFlow',
    description:
      'Spin the wheel online with our free spin the wheel tool and custom wheel spinner. Create an online spinning wheel, random wheel spinner, or picker wheel with fair odds.',
    heading: 'Spin the Wheel',
    summary:
      'Free spin the wheel online tool, custom wheel spinner, and online spinning wheel with fair odds, reveal styles, and smart import.',
    highlights: [
      'Cryptographically fair random wheel spinner with uniform odds',
      '6 reveal styles: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight',
      'Smart Import for CSV, TXT, Excel (.xlsx), Word (.docx), PDF, Google Sheets, and photos via OCR',
      'Weighted random wheel odds, multi-winner elimination mode, themes, and full-screen presentation',
    ],
    faqs: [
      {
        q: 'Is the RandomPickFlow spinning wheel genuinely random?',
        a: 'Yes. Every spin uses your browser’s secure random number generator, ensuring every slice has an exact, unbiased chance.',
      },
      {
        q: 'How is RandomPickFlow different from a traditional wheel of names?',
        a: 'RandomPickFlow is a privacy-first wheel spinner that processes all entries locally in your browser. Unlike a basic wheel of names, it offers 6 unique reveal styles, weighted random odds, multi-format file import (PDF, Excel, Word), and multi-step PickFlow workflows.',
      },
      {
        q: 'How does a weighted random wheel work?',
        a: 'When weighted mode is enabled, each slice size and winning probability scale proportionally to its assigned weight. The wheel clearly displays a weighted indicator so all participants can verify odds transparently.',
      },
      {
        q: 'Can I import entries from Excel, CSV, or PDF documents?',
        a: 'Yes. Open Smart Import inside the entries panel to load participants from CSV, TXT, Excel (.xlsx), Word (.docx), PDF, public Google Sheets links, or photos via built-in optical character recognition.',
      },
    ],
  },
  {
    path: '/random-name-picker',
    title: 'Random Name Picker: Fair Name Picker Wheel & Generator | RandomPickFlow',
    description:
      'Free online random name picker and random name generator. Pick a random name, spin a name picker wheel, and draw multiple unique winners with this fair random picker.',
    heading: 'Random Name Picker',
    summary:
      'Pick a random name or draw multiple winners fairly using Name Shuffle, Spotlight, or a custom name picker wheel.',
    highlights: [
      'Draw 1 to 25 unique winners in a single batch',
      'Automatic elimination mode removes picked names for multi-round draws',
      'Instant Name Shuffle, Spotlight, Card Flip, and name picker wheel reveal styles',
      'Smart roster import from CSV, Excel, Word, and PDF with duplicate cleanup',
    ],
    faqs: [
      {
        q: 'Can I pick multiple unique winners at once with this random name picker?',
        a: 'Yes. In the workspace header, adjust the pick count up to 25 and enable "No-repeat (remove picked)" to guarantee every selected name in the batch is completely distinct.',
      },
      {
        q: 'Is this random name generator suitable as a wheel of names alternative?',
        a: 'Yes. In addition to a classic spinning wheel, RandomPickFlow provides dedicated Name Shuffle and Spotlight reveal styles designed specifically for quick, professional name drawings without waiting through long spin animations.',
      },
      {
        q: 'How many names can I import into the name picker wheel?',
        a: 'You can paste or import thousands of names instantly. Smart Import automatically trims whitespace, removes blank lines, and cleans up duplicate entries.',
      },
    ],
  },
  {
    path: '/random-team-generator',
    title: 'Random Team Generator: Free Group Generator & Team Randomizer | RandomPickFlow',
    description:
      'Free random team generator and random group generator. Split rosters with this team generator, team randomizer, and random team picker into balanced squads.',
    heading: 'Random Team Generator',
    summary:
      'Free random team generator, group generator, and team randomizer with captains, skill balancing, and pairing rules.',
    highlights: [
      'Split by team count, group size, or random pairs',
      'Stratified skill and department balancing for equal squads',
      'Automatic team captain selection',
      'Keep-together and keep-apart pairing constraints with conflict detection',
    ],
    faqs: [
      {
        q: 'How does the random team picker balance skills and roles?',
        a: 'When you tag participants with roles or skills (such as Senior, Junior, Designer, Developer), the generator stratifies each tag group and distributes members evenly across all generated teams.',
      },
      {
        q: 'How is this random team generator better than a basic team picker wheel or group generator?',
        a: 'While a basic team picker wheel only picks one person or team at a time, our complete random team generator and team randomizer splits entire rosters instantly, balances participant skills, assigns fair captains, and supports custom pairing constraints.',
      },
      {
        q: 'Can I force specific people to stay together or stay apart?',
        a: 'Yes. Add Keep Together rules for pairs who must collaborate, or Keep Apart rules for competitors or conflicting members. The generator validates your constraints and alerts you if any rules conflict.',
      },
      {
        q: 'Can this random group generator automatically pick team captains?',
        a: 'Yes. Enable the "Assign Captains" toggle and the generator will designate one fair, random captain for each team.',
      },
    ],
  },
  {
    path: '/random-number-generator',
    title: 'Random Number Generator: Online Number Picker (1 to 100) | RandomPickFlow',
    description:
      'Free random number generator and random number picker. Generate random numbers 1 to 100 or custom ranges with no duplicates, decimals, sorting, and CSV export.',
    heading: 'Random Number Generator',
    summary:
      'Fair random number picker with custom ranges, random number 1 to 100 preset, and no-repeat draws.',
    highlights: [
      'Generate random numbers 1 to 100, 1 to 10, 1 to 50, or custom ranges',
      'Unique numbers only guarantee with zero duplicate draws',
      'Decimal precision support from 1 to 6 decimal places',
      'Ascending, descending, or unsorted ordering with one-click CSV export',
    ],
    faqs: [
      {
        q: 'How do I generate a random number 1 to 100?',
        a: 'Simply click the "1 to 100" quick preset button, choose how many numbers you need, and click Generate Numbers.',
      },
      {
        q: 'Are generated numbers guaranteed to be unique?',
        a: 'Yes. When "Unique numbers only" is checked, the random number picker guarantees no duplicate numbers appear in your generated batch.',
      },
      {
        q: 'What algorithm powers the random number picker?',
        a: 'RandomPickFlow uses browser-native secure random number generation, providing uniform, unbiased probability across your entire range.',
      },
    ],
  },
  {
    path: '/yes-or-no-wheel',
    title: 'Yes or No Wheel: Instant 50/50 Decision Picker | RandomPickFlow',
    description:
      'Spin our free Yes or No wheel for instant answers. Fair 50/50 yes or no picker and random decision maker with an optional Maybe slice and live tally.',
    heading: 'Yes or No Wheel',
    summary:
      'Instant yes or no picker and random decision maker with equal 50/50 odds or optional Maybe slice.',
    highlights: [
      'Exact 50/50 mathematical probability between Yes and No',
      'Optional balanced 3-way Yes / No / Maybe mode',
      'Live session tally tracking wins and percentage split',
      'Keyboard Spacebar shortcut for instant spins',
    ],
    faqs: [
      {
        q: 'Are the odds on the Yes or No wheel strictly 50/50?',
        a: 'Yes. Whether you display 2, 4, 6, or 8 alternating slices, the Yes and No options have exactly equal slice sizes and identical 50% probability.',
      },
      {
        q: 'Can I add a "Maybe" option to the yes or no picker?',
        a: 'Yes. Toggle "Include Maybe" in the workspace controls to switch to a balanced 3-way wheel with equal 33.3% odds for Yes, No, and Maybe.',
      },
    ],
  },
  {
    path: '/giveaway-picker',
    title: 'Giveaway Picker: Fair Random Winner Picker & Raffle Draw | RandomPickFlow',
    description:
      'Free giveaway picker, random winner picker, and raffle winner picker. Run an online lucky draw or raffle with primary winners, backups, and verified draw receipts.',
    heading: 'Giveaway Winner Picker',
    summary:
      'Fair giveaway picker, random winner picker, and raffle winner picker with backup winners and verified draw receipts.',
    highlights: [
      'Select primary winners and reserve backup alternates at once',
      'One-click duplicate entry removal for fair contest draws',
      'Optional bonus ticket weights for multi-entry raffles',
      'Downloadable PNG winner cards and verified PDF/CSV draw receipts',
    ],
    faqs: [
      {
        q: 'What information is recorded in the downloadable giveaway receipt?',
        a: 'Every draw receipt records the giveaway title, timestamp, total entry count, bonus weight status, primary winners, backup alternates, and a tamper-resistant draw reference ID.',
      },
      {
        q: 'How do reserve backup winners work in the raffle winner picker?',
        a: 'You can configure 1 to 10 backup alternates alongside your primary winners. Backups are selected from remaining non-winning entries in the same draw batch.',
      },
    ],
  },
  {
    path: '/random-image-picker',
    title: 'Random Image Picker: Image Picker Wheel & Photo Selector | RandomPickFlow',
    description:
      'Free random image picker and image picker wheel. Upload your own photos or use starter image cards to choose random pictures with smooth spotlight reveal.',
    heading: 'Random Image Picker',
    summary:
      'Image picker wheel and visual photo selector with custom uploads, labels, and spotlight reveal.',
    highlights: [
      'Upload PNG, JPG, and WebP pictures or use the built-in starter gallery',
      'Custom text labels for each picture card',
      'Engaging spotlight selection animation',
      'No-repeat mode eliminates chosen photos between rounds',
    ],
    faqs: [
      {
        q: 'What image formats can I upload to the random image picker?',
        a: 'You can upload PNG, JPG, JPEG, and WebP image files. Images are processed locally in your browser for complete privacy.',
      },
      {
        q: 'Can I eliminate drawn images across multiple rounds?',
        a: 'Yes. Toggle "No-repeat (remove picked)" to eliminate each chosen image card so each picture is selected exactly once.',
      },
    ],
  },
  {
    path: '/classroom-picker',
    title: 'Random Student Picker: Classroom Name Picker & Student Selector | RandomPickFlow',
    description:
      'Free random student picker and classroom name picker for teachers. Use this random student selector and student name picker to track fairness, rosters, and quiz prompts.',
    heading: 'Random Student Picker',
    summary:
      'Teacher-ready random student picker, student name picker, and classroom name picker with participation fairness tracking.',
    highlights: [
      'Multiple class rosters with quick switching between periods',
      'Fairness Mode ensures all students are called before anyone repeats',
      'One-click absent student exclusion toggles',
      'Integrated Question Bank pairs students with discussion prompts',
    ],
    faqs: [
      {
        q: 'How does Fairness Mode work in this random student picker?',
        a: 'Fairness Mode tracks each student’s pick frequency. Students called fewer times receive higher probability so every student is called before anyone is repeated across class periods.',
      },
      {
        q: 'Can I manage multiple class periods with this student name picker?',
        a: 'Yes. You can create separate class tabs (e.g., Period 1, Period 2, Homeroom), each with its own roster, absent student list, and question bank.',
      },
    ],
  },
  {
    path: '/coin-flip',
    title: 'Coin Flip Online: Flip a Coin with 3D Heads or Tails | RandomPickFlow',
    description:
      'Instant coin flip online tool. Flip a coin with realistic 3D animation, toss 1 to 10 coins simultaneously, customize labels, and track Heads vs Tails percentages.',
    heading: 'Coin Flip Online',
    summary:
      'Flip a coin online with realistic 3D animation, custom labels, and 1 to 10 coin toss counts.',
    highlights: [
      'Flip 1 to 10 virtual 3D coins simultaneously',
      'Custom side labels for two-way choices and player picks',
      'Live Heads and Tails tally with percentage calculations',
      'Cryptographically fair 50/50 probability',
    ],
    faqs: [
      {
        q: 'Is this online coin flip truly 50/50 fair?',
        a: 'Yes. Every virtual coin toss uses cryptographic random generation, guaranteeing an exact mathematical 50% probability for Heads and 50% for Tails.',
      },
      {
        q: 'Can I flip multiple coins at the same time?',
        a: 'Yes. You can select between 1 and 10 coins to flip simultaneously, and the tool displays both individual coin faces and total tally counts.',
      },
    ],
  },
  {
    path: '/dice-roller',
    title: 'Dice Roller Online: Roll a Dice Online (D6 & RPG Dice) | RandomPickFlow',
    description:
      'Free 3D dice roller online. Roll a dice online with D4, D6, D8, D10, D12, D20, and D100 dice, roll up to 20 dice at once, add modifiers, and see instant totals.',
    heading: 'Dice Roller Online',
    summary:
      'Roll a dice online with 3D virtual D4, D6, D8, D10, D12, D20, and D100 dice and modifier totals.',
    highlights: [
      'Complete polyhedral dice set: D4, D6, D8, D10, D12, D20, and D100',
      'Roll 1 to 20 dice simultaneously with realistic 3D physics',
      'Positive and negative modifiers (+/-) with instant sum totals',
      'Session roll log tracking all individual dice faces',
    ],
    faqs: [
      {
        q: 'Are dice rolls on this online dice roller unbiased?',
        a: 'Yes. Every die face has an exact uniform mathematical probability powered by your browser’s secure random number generator.',
      },
      {
        q: 'What polyhedral dice types are supported?',
        a: 'RandomPickFlow supports the complete standard set of 7 polyhedral tabletop dice: D4, D6, D8, D10, D12, D20, and D100.',
      },
    ],
  },
  {
    path: '/random-letter-generator',
    title: 'Random Letter Generator: Free A to Z Letter Picker | RandomPickFlow',
    description:
      'Free random letter generator and random letter picker from A to Z. Filter vowels or consonants, exclude letters, prevent repeats, and draw multiple letters.',
    heading: 'Random Letter Generator',
    summary:
      'Random letter picker from A to Z with vowel, consonant, and no-repeat round filters.',
    highlights: [
      'Draw from All Letters (A–Z), Vowels Only, or Consonants Only',
      'Letter exclusion grid to skip uncommon letters (Q, X, Z)',
      'No-Repeat mode for category word games and Scattergories',
      'Draw 1 to 26 letters at once with bold visual cards',
    ],
    faqs: [
      {
        q: 'Can I exclude specific letters like Q, X, and Z?',
        a: 'Yes. In the alphabet exclusion grid, simply click any letter to toggle it on or off from the active drawing pool.',
      },
      {
        q: 'How does No-Repeat mode work in this random letter picker?',
        a: 'When No-Repeat mode is active, drawn letters are removed from the pool until all eligible letters have been drawn or you click Reset Pool.',
      },
    ],
  },
  {
    path: '/random-color-picker',
    title: 'Random Color Generator: Color Picker & Palette Builder | RandomPickFlow',
    description:
      'Free random color generator and random color picker. Generate 1 to 6 harmonious colors, lock favorite swatches, test contrast, and copy HEX, RGB, and CSS.',
    heading: 'Random Color Generator',
    summary:
      'Random color picker and palette generator with HEX, RGB, HSL codes, and contrast checks.',
    highlights: [
      'Generate 1 to 6 coordinated swatches with Vibrant, Pastel, or Deep styles',
      'Lock favorite swatches while rolling new complementary colors',
      'Live light and dark text readability scores for accessibility',
      'One-click copy for HEX, RGB, HSL, and full palette CSS variables',
    ],
    faqs: [
      {
        q: 'What color formats does this random color generator support?',
        a: 'You can copy colors as HEX codes, RGB values, HSL values, or as a full CSS variables snippet.',
      },
      {
        q: 'Does the tool check text contrast accessibility?',
        a: 'Yes. Every generated swatch evaluates its contrast ratio against both light and dark text so you know immediately whether text is easily readable.',
      },
    ],
  },
  {
    path: '/random-date-generator',
    title: 'Random Date Generator: Pick Random Dates & Weekdays | RandomPickFlow',
    description:
      'Free random date generator for any date range. Filter by weekdays, weekends, or specific days of the week with no repeats, leap year support, and export.',
    heading: 'Random Date Generator',
    summary:
      'Pick random calendar dates across custom ranges with weekday and weekend filters.',
    highlights: [
      'Custom calendar date range selection spanning any year',
      'Filter for Weekdays Only, Weekends Only, or specific days of the week',
      'Accurate Gregorian calendar calculations including leap years',
      'Unique dates mode and clean CSV export',
    ],
    faqs: [
      {
        q: 'Can I generate only weekdays (Monday through Friday)?',
        a: 'Yes. Select the "Weekdays Only" filter to exclude Saturdays and Sundays automatically from your generated dates.',
      },
      {
        q: 'Does this random date generator handle leap years accurately?',
        a: 'Yes. The generator adheres strictly to the Gregorian calendar, including February 29 accurately during leap years.',
      },
    ],
  },
  {
    path: '/pickflow',
    title: 'PickFlow Builder: Multi-Step Random Selection Studio | RandomPickFlow',
    description:
      'Connect multi-step random selection workflows. Import data, filter, pick winners, split into teams, assign captains, and export results in one visual studio.',
    heading: 'PickFlow Builder',
    summary:
      'Visual multi-step random decision maker: import, filter, pick winners, and generate teams.',
    highlights: [
      'Chain multi-step selection pipelines with live stage previews',
      'Import CSV, Excel, Word, PDF, or Google Sheets datasets',
      'Deduplicate, pick finalists, split teams, and assign captains',
      'Save custom workflows and export results to CSV, JSON, or PDF',
    ],
    faqs: [
      {
        q: 'Can I save and reuse my custom PickFlow workflows?',
        a: 'Yes. You can save any custom workflow setup in your browser and reload it anytime with new participant data.',
      },
      {
        q: 'Is randomization in PickFlow as fair as the spinning wheel?',
        a: 'Yes. Every step in PickFlow uses the exact same cryptographically secure random number generation as our individual tools.',
      },
    ],
  },
  {
    path: '/templates',
    title: 'Wheel Templates: 12 Ready-to-Spin Picker Wheel Presets | RandomPickFlow',
    description:
      'Browse 12 ready-to-spin wheel templates and random choice picker presets for classrooms, giveaways, dinner decisions, games, and team icebreakers.',
    heading: 'Wheel Templates Library',
    summary:
      'Preview any ready-made picker wheel template or random choice picker preset and start spinning immediately.',
    highlights: [
      '12 curated templates across Classroom, Events, Social, Work, and Lifestyle',
      'One-click launch directly into the Spin the Wheel workspace',
      'Fully customizable entries, slice colors, and sound effects',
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
      'Plain-language privacy policy explaining browser-only data retention, student privacy, and cookie preferences.',
    highlights: [
      'Browser-only storage for entries, rosters, files, and workflows with zero server uploads',
      'Strict student and participant confidentiality with zero sharing of lists or rosters',
      'Optional anonymous analytics active only after explicit visitor consent',
      'Third-party advertising opt-out controls and regional consent compliance',
      'Strict policy preventing any ads over interactive wheel, buttons, or winner dialogs',
    ],
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service | RandomPickFlow',
    description:
      'Terms of service for using RandomPickFlow’s free online random picker tools, wheels, and workflow builder.',
    heading: 'Terms of Service',
    summary: 'Terms governing use of RandomPickFlow free online random picker tools.',
    highlights: [
      'Free access for educational, personal, commercial, and classroom decision-making',
      'Cryptographically fair random number generation directly in your browser',
      'User ownership of custom wheel entries and exported lists',
    ],
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy | RandomPickFlow',
    description:
      'Learn how RandomPickFlow uses essential browser storage and optional consent-controlled cookies.',
    heading: 'Cookie Policy',
    summary: 'Details on essential browser storage and optional analytics and advertising preferences.',
    highlights: [
      'Essential browser storage for theme preferences and offline list persistence',
      'Optional product analytics active only after visitor opt-in',
      'Consolidated privacy and cookie choice management via Cookie preferences',
    ],
  },
  {
    path: '/about',
    title: 'About RandomPickFlow: Free & Fair Online Random Pickers',
    description:
      'Learn about RandomPickFlow, our privacy-first design, cryptographically fair randomization, and our free suite of 14 random picker tools and workflows.',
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
  {
    path: '/wheel-of-names-alternative',
    title: 'Wheel of Names Alternative: Feature Comparison & Migration | RandomPickFlow',
    description:
      'Looking for a Wheel of Names alternative? Compare RandomPickFlow vs Wheel of Names and Picker Wheel: 6 reveal styles, PDF/Word/Excel import, teams, and zero login.',
    heading: 'The Modern Wheel of Names Alternative',
    summary:
      'Objective feature comparison and 30-second migration guide between RandomPickFlow, Wheel of Names, and Picker Wheel.',
    highlights: [
      '6 distinct reveal styles: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight',
      'Smart Import supporting CSV, TXT, Excel (.xlsx), Word (.docx), PDF, and photos via OCR',
      'Integrated balanced team generation with captains and pairing rules',
      'Classroom Fairness Mode and discussion Question Bank integration',
      'Private browser processing with zero sign-up or accounts required',
    ],
    faqs: [
      {
        q: 'Is RandomPickFlow affiliated with Wheel of Names or Picker Wheel?',
        a: 'No. RandomPickFlow is an independent, free random decision-making platform built from the ground up to offer modern reveal styles, multi-format file import, and multi-step PickFlow workflows.',
      },
      {
        q: 'Can I import my existing lists from Wheel of Names into RandomPickFlow?',
        a: 'Yes. Simply copy your list of names from Wheel of Names and paste them into RandomPickFlow’s entry list, or import CSV, TXT, Excel, Word, or PDF files directly via Smart Import.',
      },
      {
        q: 'Do I need an account to save wheels or create teams?',
        a: 'No. RandomPickFlow requires no accounts, passwords, or subscriptions. Your custom wheels and workflows are saved securely in your web browser.',
      },
      {
        q: 'What reveal animations are available besides the spinning wheel?',
        a: 'RandomPickFlow provides 6 distinct reveal modes: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight.',
      },
    ],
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
  html = html.replace(/\s*<meta\s+name="google-adsense-account"[\s\S]*?\/>/g, '');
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
