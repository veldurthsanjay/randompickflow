import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE_URL = String(process.env.VITE_SITE_URL || 'https://randompickflow.online').replace(/\/+$/, '');
const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const MANIFEST_PATH = path.join(import.meta.dirname, 'sitemap-manifest.json');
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
 * - Real visible semantic HTML inside #root with full instructions, examples, capabilities,
 *   related-tool links, FAQs, and crawlable navigation (cleanly replaced when React mounts)
 * - Optional AdSense verification meta tag + dist/ads.txt ONLY when a real ca-pub-XXXXXXXXXXXXXXXX is provided
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'Spin the Wheel Online: Free Custom Wheel | RandomPickFlow',
    description:
      'Spin the wheel online with our free custom wheel spinner. Create a fair picker wheel with weighted odds, 6 reveal styles, and spreadsheet import.',
    heading: 'Spin the Wheel',
    summary:
      'Free online wheel spinner and random choice picker with fair odds, 6 reveal styles, and smart import.',
    intro:
      'RandomPickFlow is a free online wheel spinner and random choice picker. Customize slices with weighted odds, sound effects, 6 reveal styles, and smart spreadsheet import—whether you are running a live giveaway, classroom activity, or quick everyday decision.',
    workspaceDescription:
      'Spin a custom wheel or switch between 6 reveal styles with weighted odds, sound effects, Smart Import (CSV, Excel, Word, PDF, OCR), and CSV/PDF export.',
    howToSteps: [
      'Type or paste entries into the list editor, or use Smart Import to pull names from CSV, Excel, Word, PDF, or images.',
      'Optionally set weighted random wheel odds, choose multiple winners, or switch reveal styles to Slot Machine, Mystery Box, or Spotlight.',
      'Click Spin or press Spacebar. The random wheel spinner calculates an unbiased, fair pick and lands smoothly on the winning slice.',
      'Eliminate the winner for subsequent rounds, export results to CSV or PDF, or save your picker wheel for future sessions.',
    ],
    useCases: [
      {
        title: 'Live Giveaways & Raffles',
        description: 'Run clear, trustworthy draws on stream with full-screen presentation mode and winner history.',
      },
      {
        title: 'Classroom & Team Decisions',
        description: 'Select students or team members fairly without repeats and keep everyone engaged during meetings or quizzes.',
      },
      {
        title: 'Everyday Decision Maker',
        description: 'Settle dinner choices, workout routines, game night picks, or chores in seconds with a random choice picker.',
      },
      {
        title: 'Workshops & Icebreakers',
        description: 'Assign discussion topics, breakout prompts, or lightning-talk speakers across large groups effortlessly.',
      },
    ],
    highlights: [
      'Cryptographically fair random wheel spinner with uniform odds',
      '6 reveal styles: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight',
      'Smart Import for CSV, TXT, Excel (.xlsx), Word (.docx), PDF, Google Sheets, and photos via OCR',
      'Weighted random wheel odds, multi-winner elimination mode, themes, and full-screen presentation',
    ],
    relatedSlugs: ['wheel-of-names-alternative', 'random-name-picker', 'giveaway-picker', 'yes-or-no-wheel', 'pickflow', 'christmas-2026', 'happy-new-year-2027'],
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
    title: 'Random Name Picker: Fair Name Wheel & Draw | RandomPickFlow',
    description:
      'Free online random name picker and winner generator. Draw one or multiple unique names, spin a name wheel, or use Name Shuffle and Spotlight reveals.',
    heading: 'Random Name Picker',
    summary:
      'Pick a random name or draw multiple winners fairly using Name Shuffle, Spotlight, or a custom wheel.',
    intro:
      'Need to select participants fairly? Our free random name picker handles rosters of any size. Draw single or multiple unique winners, spin the wheel, eliminate picked names automatically, or switch between Name Shuffle and Spotlight reveals.',
    workspaceDescription:
      'Draw 1 to 25 unique names using Name Shuffle, Spotlight, Card Flip, or the spinning wheel, with no-repeat mode, Smart Import, sound effects, and CSV/PDF export.',
    howToSteps: [
      'Paste names one per line, enter comma-separated entries, or load a roster using Smart Import.',
      'Set your target winner count (1 to 25 unique winners) and choose whether to remove picked names for multi-round draws.',
      'Select your preferred reveal style—including Name Shuffle, Spotlight, Card Flip, or a classic name picker wheel.',
      'Run the draw to pick a random name fairly, copy the winner card, and export the timestamped draw log.',
    ],
    useCases: [
      { title: 'Standup & Meeting Facilitation', description: 'Pick a random name to lead daily standups, sprint reviews, or design critiques without favoritism.' },
      { title: 'Prize Draws & Giveaways', description: 'Select multiple unique winners and reserve alternates from attendee rosters in a single click.' },
      { title: 'Secret Gift & Partner Exchanges', description: 'Draw names cleanly with automatic elimination turned on so no participant is picked twice.' },
      { title: 'Classroom Turn-Taking', description: 'Select student participants quickly without long spin animations using rapid Name Shuffle.' },
    ],
    highlights: [
      'Draw 1 to 25 unique winners in a single batch',
      'Automatic elimination mode removes picked names for multi-round draws',
      'Instant Name Shuffle, Spotlight, Card Flip, and name picker wheel reveal styles',
      'Smart roster import from CSV, Excel, Word, and PDF with duplicate cleanup',
    ],
    relatedSlugs: ['spin-the-wheel', 'classroom-picker', 'giveaway-picker', 'random-team-generator'],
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
    title: 'Random Team Generator: Balanced Squad Maker | RandomPickFlow',
    description:
      'Free random team and group generator. Split rosters into balanced squads by team count or group size with captains, skill balancing, and pairing rules.',
    heading: 'Random Team Generator',
    summary:
      'Free random team and group generator with captains, skill balancing, and keep-together or keep-apart rules.',
    intro:
      'Form balanced squads in seconds with our free random team generator. Split any roster by team count, group size, or random pairs, assign team captains automatically, balance by skill or department tags, and apply keep-together or keep-apart rules.',
    workspaceDescription:
      'Split rosters by team count, group size, or pairs with skill balancing, automatic captain selection, keep-together/apart rules, Smart Import, and CSV/PDF/clipboard export.',
    howToSteps: [
      'Enter participants manually or import a roster via CSV, Excel, Word, or PDF.',
      'Optionally add skill or department tags (e.g., "Alex | Senior" or "Taylor, Design") to enable balanced distribution.',
      'Choose your split mode (by number of teams, group size, or random pairs) and toggle automatic captain selection.',
      'Set custom Keep Together or Keep Apart constraints, generate your teams, and export to CSV or PDF.',
    ],
    useCases: [
      { title: 'Hackathons & Project Groups', description: 'Use this random group generator to balance developers, designers, and project leads across teams evenly.' },
      { title: 'Sports & Recreational Leagues', description: 'Create fair pickup teams, assign captains automatically, and reshuffle anytime.' },
      { title: 'Classroom Group Work', description: 'Act as a classroom random team picker to pair students while separating specific peers or balancing reading levels.' },
      { title: 'Workshops & Breakout Rooms', description: 'Form discussion pods and automatically assign one facilitator per table.' },
    ],
    highlights: [
      'Split by team count, group size, or random pairs',
      'Stratified skill and department balancing for equal squads',
      'Automatic team captain selection',
      'Keep-together and keep-apart pairing constraints with conflict detection',
    ],
    relatedSlugs: ['classroom-picker', 'random-name-picker', 'pickflow', 'spin-the-wheel'],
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
    title: 'Random Number Generator: 1 to 100 Picker | RandomPickFlow',
    description:
      'Free online random number generator. Pick numbers from 1 to 100 or custom ranges with no duplicates, decimal precision, sorting, and CSV export.',
    heading: 'Random Number Generator',
    summary:
      'Fair number picker with custom ranges, 1 to 100 preset, and no-repeat draws.',
    intro:
      'Generate fair numbers across any range with our free random number generator. Use quick presets like 1 to 100 or Lottery 6/49, draw unique numbers with no duplicates, configure decimal precision, and sort results instantly.',
    workspaceDescription:
      'Generate 1 to 1,000 numbers across custom ranges or quick presets (1 to 100, Lottery 6/49) with unique-only mode, decimals, sorting, sound effects, and CSV/clipboard export.',
    howToSteps: [
      'Set your Minimum and Maximum values, or click a quick preset like 1 to 100, 1 to 10, 1 to 50, or Lottery 6/49.',
      'Select how many numbers to generate (1 to 1,000) and choose whether duplicates are allowed.',
      'Optionally set decimal precision and choose your sorting order (Unsorted, Ascending, or Descending).',
      'Click Generate Numbers to receive unbiased results, then copy or export to CSV.',
    ],
    useCases: [
      { title: 'Raffles & Numbered Ticket Draws', description: 'Draw winning ticket numbers from any custom numbered range without duplicates.' },
      { title: 'Research & Statistical Sampling', description: 'Pick random row numbers, participant IDs, or survey indices with uniform fairness.' },
      { title: 'Contests, Games & Giveaways', description: 'Generate random numbers 1 to 100 for classroom games, bingo, trivia, or board game counters.' },
    ],
    highlights: [
      'Generate random numbers 1 to 100, 1 to 10, 1 to 50, or custom ranges',
      'Unique numbers only guarantee with zero duplicate draws',
      'Decimal precision support from 1 to 6 decimal places',
      'Ascending, descending, or unsorted ordering with one-click CSV export',
    ],
    relatedSlugs: ['dice-roller', 'coin-flip', 'random-date-generator', 'giveaway-picker'],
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
      'Spin our free Yes or No wheel for instant answers. Fair 50/50 decision maker with an optional Maybe slice, sound effects, and live tally.',
    heading: 'Yes or No Wheel',
    summary:
      'Instant yes or no decision maker with equal 50/50 odds or optional Maybe slice.',
    intro:
      'Overcome indecision with our free Yes or No wheel. This instant decision maker provides exact 50/50 odds, an optional balanced Maybe slice, sound effects, and a live session score counter.',
    workspaceDescription:
      'Spin a balanced 50/50 Yes or No wheel (2 to 8 slices) or 3-way Yes / No / Maybe mode with sound effects, Spacebar shortcut, and live session tally.',
    howToSteps: [
      'Select your wheel configuration: 2, 4, 6, or 8 alternating slices, or enable 3-way Yes / No / Maybe mode.',
      'Click Spin or hit Spacebar to start the wheel with authentic clicking sounds.',
      'Watch the wheel land fairly on Yes or No, and view your running session tally below.',
    ],
    useCases: [
      { title: 'Quick Daily Decisions', description: 'Decide whether to order takeout, go for a run, buy an item, or take a break in seconds.' },
      { title: 'Livestream Q&A & Challenges', description: 'Let viewers ask yes-or-no questions live on stream and spin the wheel for an unbiased response.' },
      { title: 'Game Night & Party Prompts', description: 'Use as a random choice picker for party dares, truth-or-dare challenges, or trivia mini-games.' },
    ],
    highlights: [
      'Exact 50/50 mathematical probability between Yes and No',
      'Optional balanced 3-way Yes / No / Maybe mode',
      'Live session tally tracking wins and percentage split',
      'Keyboard Spacebar shortcut for instant spins',
    ],
    relatedSlugs: ['coin-flip', 'spin-the-wheel', 'dice-roller', 'random-color-picker'],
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
    title: 'Giveaway Picker: Fair Random Winner & Raffle | RandomPickFlow',
    description:
      'Free giveaway and raffle winner picker. Run transparent online lucky draws with primary winners, backup alternates, and verified draw receipts.',
    heading: 'Giveaway Winner Picker',
    summary:
      'Fair giveaway and raffle picker with backup winners and verified draw receipts.',
    intro:
      'Run transparent contests with our free giveaway winner picker. Built for social media raffles, community events, and lucky draws, it selects primary winners plus reserve alternates and generates timestamped draw receipts.',
    workspaceDescription:
      'Select primary winners and reserve backups from imported rosters (CSV, Excel, Word, PDF, Google Sheets) with duplicate removal, bonus weights, sound effects, PNG winner cards, and PDF/CSV receipts.',
    howToSteps: [
      'Paste participant names or import entries directly from CSV, Excel, TXT, or public Google Sheets.',
      'Use the duplicate removal button to ensure fair single entries, or assign weights for bonus raffle tickets.',
      'Set your required number of primary winners and reserve backup alternates.',
      'Click Pick Winners to draw fairly, then download a Winner Card PNG or an official PDF/CSV draw receipt.',
    ],
    useCases: [
      { title: 'Social Media & Creator Giveaways', description: 'Draw verified YouTube, Instagram, or Discord winners on stream with full audit transparency.' },
      { title: 'Charity Raffles & Door Prizes', description: 'Act as a raffle winner picker supporting multi-ticket entries and backup alternates if a winner is absent.' },
      { title: 'Corporate & Conference Lucky Draws', description: 'Conduct professional online lucky draw drawings with downloadable PDF audit documentation.' },
      { title: 'Community Contests & Tournaments', description: 'Select tournament wildcards or door prize recipients with tamper-resistant receipts.' },
    ],
    highlights: [
      'Select primary winners and reserve backup alternates at once',
      'One-click duplicate entry removal for fair contest draws',
      'Optional bonus ticket weights for multi-entry raffles',
      'Downloadable PNG winner cards and verified PDF/CSV draw receipts',
    ],
    relatedSlugs: ['spin-the-wheel', 'random-name-picker', 'pickflow', 'random-number-generator'],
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
    title: 'Random Image Picker: Photo & Picture Selector | RandomPickFlow',
    description:
      'Free online random image picker. Upload your own photos or use starter image cards to choose random pictures with spotlight reveal.',
    heading: 'Random Image Picker',
    summary:
      'Visual photo selector with custom image uploads, labels, and spotlight reveal.',
    intro:
      'Pick photos and picture cards with our free random image picker. Upload your own image gallery or choose from starter food, travel, and character cards with visual spotlight animation and elimination mode.',
    workspaceDescription:
      'Upload PNG, JPG, or WebP photos or use starter image cards, add custom labels, and draw with spotlight animation, sound effects, and no-repeat elimination.',
    howToSteps: [
      'Upload image files (PNG, JPG, WebP) or browse built-in starter card collections.',
      'Add optional text labels to identify items, dishes, or players.',
      'Click Pick Image to start the visual spotlight selection animation.',
      'Optionally eliminate drawn pictures across multiple rounds so each photo is chosen once.',
    ],
    useCases: [
      { title: 'Dinner & Restaurant Chooser', description: 'Upload pictures of favorite dishes or local restaurants and let fate decide dinner.' },
      { title: 'Design & Visual Critiques', description: 'Select random student design submissions or moodboard inspirations for team critique.' },
      { title: 'Party Games & Flashcards', description: 'Use pictures for charades, vocabulary practice, or character elimination games.' },
    ],
    highlights: [
      'Upload PNG, JPG, and WebP pictures or use the built-in starter gallery',
      'Custom text labels for each picture card',
      'Engaging spotlight selection animation',
      'No-repeat mode eliminates chosen photos between rounds',
    ],
    relatedSlugs: ['spin-the-wheel', 'random-color-picker', 'pickflow', 'yes-or-no-wheel'],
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
    title: 'Random Student Picker: Classroom Name Selector | RandomPickFlow',
    description:
      'Free classroom student picker for teachers. Manage class rosters, track participation with Fairness Mode, exclude absent students, and pair quiz prompts.',
    heading: 'Random Student Picker',
    summary:
      'Teacher-ready classroom picker with class rosters, participation fairness tracking, and question banks.',
    intro:
      'Built specifically for educators, our classroom student picker ensures equitable participation. Manage multiple class rosters, track calling history with Fairness Mode, temporarily mark absent students, and pair picks with discussion prompts.',
    workspaceDescription:
      'Manage multiple class rosters, call students fairly with Fairness Mode or Equal Random, toggle absent students, pair picks with a Question Bank, and project in Presentation Mode with sound effects.',
    howToSteps: [
      'Create, manage and switch between class rosters.',
      'Choose between Equal-Probability Random or Fairness Mode (which prioritizes students called fewer times).',
      'Optionally add a Question Bank to pair each chosen student with a discussion topic or quiz prompt.',
      'Toggle absent students off with one click, and enter Classroom Presentation Mode for high-contrast board projection.',
    ],
    useCases: [
      { title: 'Equitable Cold-Calling & Discussions', description: 'Ensure quiet and vocal students receive equal participation opportunities across lessons.' },
      { title: 'Reading & Oral Quizzes', description: 'Randomly select readers or oral test participants without perception of teacher bias.' },
      { title: 'Classroom Jobs & Helper Selection', description: 'Assign line leaders, lab assistants, or board cleaners fairly on a rotating roster.' },
      { title: 'Small Group Discussion Pods', description: 'Divide present students into balanced discussion groups with one click.' },
    ],
    highlights: [
      'Multiple class rosters with quick switching between periods',
      'Fairness Mode ensures all students are called before anyone repeats',
      'One-click absent student exclusion toggles',
      'Integrated Question Bank pairs students with discussion prompts',
    ],
    relatedSlugs: ['random-team-generator', 'random-name-picker', 'spin-the-wheel', 'pickflow'],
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
    title: 'Coin Flip Online: 3D Heads or Tails Toss | RandomPickFlow',
    description:
      'Instant 3D coin flip online tool. Toss 1 to 10 virtual coins simultaneously, customize Heads or Tails labels, and track live session percentages.',
    heading: 'Coin Flip Online',
    summary:
      'Flip a coin online with realistic 3D animation, custom labels, and 1 to 10 coin toss counts.',
    intro:
      'Make quick decisions with our free coin flip online tool. Flip a coin with realistic 3D motion and sound, toss up to 10 coins at once, customize Heads and Tails labels, and track live session statistics.',
    workspaceDescription:
      'Flip 1 to 10 virtual 3D coins simultaneously with custom Heads and Tails labels, realistic motion and sound effects, Spacebar shortcut, and live session percentages.',
    howToSteps: [
      'Choose how many coins to toss at once (1 to 10 coins).',
      'Optionally customize your side labels (such as Yes/No, Team A/Team B, or custom names).',
      'Click Flip Coin or press Spacebar to toss the 3D coin.',
      'View individual coin results, running Heads/Tails counts, and live percentage breakdowns.',
    ],
    useCases: [
      { title: 'Sports & Game Kickoffs', description: 'Determine who serves first, chooses sides, or leads the first turn in board games.' },
      { title: 'Probability & Math Lessons', description: 'Demonstrate the Law of Large Numbers by flipping 10 coins simultaneously and observing distribution trends.' },
      { title: 'Quick Two-Way Decisions', description: 'Break everyday deadlocks between two choices in a split second.' },
    ],
    highlights: [
      'Flip 1 to 10 virtual 3D coins simultaneously',
      'Custom side labels for two-way choices and player picks',
      'Live Heads and Tails tally with percentage calculations',
      'Cryptographically fair 50/50 probability',
    ],
    relatedSlugs: ['yes-or-no-wheel', 'dice-roller', 'random-number-generator', 'spin-the-wheel'],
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
    title: 'Dice Roller Online: 3D D6 & RPG Dice | RandomPickFlow',
    description:
      'Free 3D dice roller online. Roll D4, D6, D8, D10, D12, D20, and D100 dice, roll up to 20 dice at once, add modifiers, and view instant totals.',
    heading: 'Dice Roller Online',
    summary:
      'Roll a dice online with 3D virtual D4, D6, D8, D10, D12, D20, and D100 dice and modifier totals.',
    intro:
      'Roll standard 6-sided dice for board games or polyhedral RPG dice (D4, D6, D8, D10, D12, D20, D100) for tabletop campaigns with our free 3D dice roller, complete with quantity controls and +/- modifiers.',
    workspaceDescription:
      'Roll 1 to 20 3D polyhedral dice (D4, D6, D8, D10, D12, D20, D100) with positive or negative modifiers, sound effects, instant totals, and a session roll log.',
    howToSteps: [
      'Select your die type: standard D6 or tabletop polyhedral dice (D4, D8, D10, D12, D20, D100).',
      'Set the number of dice to roll (1 to 20 dice) and add an optional positive or negative modifier (+/-).',
      'Click Roll Dice or tap the dice tray to roll with realistic sound effects and physics.',
      'Review individual dice rolls, modifiers, and your instant sum total in the roll history log.',
    ],
    useCases: [
      { title: 'Board Games & Family Nights', description: 'Roll 1 or 2 D6 dice on your phone or tablet when physical dice are missing.' },
      { title: 'Tabletop RPGs (D&D, Pathfinder)', description: 'Roll 2d20 advantage checks, 4d6 stat rolls, or D100 percentage checks with automatic modifier calculations.' },
      { title: 'Classroom Probability Activities', description: 'Conduct hands-on math and probability experiments with multi-dice rolling.' },
    ],
    highlights: [
      'Complete polyhedral dice set: D4, D6, D8, D10, D12, D20, and D100',
      'Roll 1 to 20 dice simultaneously with realistic 3D physics',
      'Positive and negative modifiers (+/-) with instant sum totals',
      'Session roll log tracking all individual dice faces',
    ],
    relatedSlugs: ['coin-flip', 'random-number-generator', 'spin-the-wheel', 'yes-or-no-wheel'],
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
    title: 'Random Letter Generator: A to Z Picker | RandomPickFlow',
    description:
      'Free random letter generator and random letter picker from A to Z. Filter vowels or consonants, exclude letters, prevent repeats, and draw multiple letters.',
    heading: 'Random Letter Generator',
    summary:
      'Random letter picker from A to Z with vowel, consonant, and no-repeat round filters.',
    intro:
      'Generate fair random letters from the English alphabet with our free random letter generator. Choose from full A–Z, vowels only, or consonants only, exclude specific letters, draw multiple letters at once, and prevent repeats across rounds.',
    workspaceDescription:
      'Draw 1 to 10 letters from A to Z, Vowels Only, or Consonants Only with custom exclusions, uppercase/lowercase toggle, no-repeat mode, sound effects, and draw history.',
    howToSteps: [
      'Select your letter pool: All Letters (A–Z), Vowels Only (A, E, I, O, U), or Consonants Only.',
      'Optionally type any letters you want to exclude (e.g., Q, X, Z).',
      'Choose whether to draw uppercase or lowercase letters and toggle No-Repeat mode.',
      'Click Generate Letter to draw unbiased results instantly with letter history tracking.',
    ],
    useCases: [
      { title: 'Word Games & Scrabble Practice', description: 'Generate random starter letters for word chains, anagram puzzles, or Category games.' },
      { title: 'Classroom Phonics & Spelling', description: 'Call on students to name objects or spell words beginning with the randomly generated letter.' },
      { title: 'Creative Writing Prompts', description: 'Challenge writers to craft alliteration lines or start character names with drawn letters.' },
    ],
    highlights: [
      'Draw from All Letters (A–Z), Vowels Only, or Consonants Only',
      'Exclude difficult or undesired letters with custom blocklists',
      'Draw 1 to 10 letters at once with uppercase/lowercase formatting',
      'No-repeat mode eliminates drawn letters until the alphabet is exhausted',
    ],
    relatedSlugs: ['random-number-generator', 'spin-the-wheel', 'random-color-picker', 'dice-roller'],
    faqs: [
      {
        q: 'Can I restrict the random letter generator to vowels or consonants only?',
        a: 'Yes. You can switch between "All Letters", "Vowels Only", and "Consonants Only" with a single click.',
      },
    ],
  },
  {
    path: '/random-color-picker',
    title: 'Random Color Generator: Hex & Palette Picker | RandomPickFlow',
    description:
      'Free random color generator. Generate random colors with HEX, RGB, HSL values, color name matching, contrast ratios, and copy-ready CSS palettes.',
    heading: 'Random Color Generator',
    summary:
      'Generate random colors and harmonious palettes with HEX, RGB, HSL values, and CSS copy.',
    intro:
      'Discover fresh color inspiration with our free random color generator. Generate single shades or harmonious 5-color palettes across monochromatic, analogous, complementary, triadic, and vibrant modes, complete with instant HEX and RGB copying.',
    workspaceDescription:
      'Generate single colors or 5-color harmonious palettes (Vibrant, Pastel, Dark, Earth Tones, Monochromatic) with HEX, RGB, HSL values, WCAG contrast ratings, lockable swatches, and clipboard copy.',
    howToSteps: [
      'Choose your generation mode: Single Color, 5-Color Palette, or Tint & Shade scale.',
      'Select a harmony filter (Vibrant, Pastel, Dark, Neon, Earth Tones, or Monochromatic).',
      'Click Generate Color or press Spacebar to produce fresh, balanced color values.',
      'Click any color swatch to copy its HEX, RGB, or HSL code to your clipboard.',
    ],
    useCases: [
      { title: 'Web & Graphic Design Inspiration', description: 'Overcome creative blocks with instant, WCAG-contrast-checked color palettes for UI cards and logos.' },
      { title: 'Art & Illustration Challenges', description: 'Limit drawing prompts to a randomly generated 3-color or 5-color palette.' },
      { title: 'Interior & Decor Moodboards', description: 'Explore surprising, harmonious paint and textile combinations for home design.' },
    ],
    highlights: [
      'Instant HEX, RGB, and HSL color code display with one-click copying',
      'Multiple harmony modes: Random, Pastel, Vibrant, Dark, and Earth Tones',
      'WCAG accessibility contrast score calculation against black and white text',
      'Lock favorite colors while regenerating remaining palette slots',
    ],
    relatedSlugs: ['random-image-picker', 'spin-the-wheel', 'random-number-generator', 'pickflow'],
    faqs: [
      {
        q: 'What color formats does this random color generator provide?',
        a: 'Every generated color provides HEX, RGB, and HSL values along with estimated human color names and WCAG contrast ratings.',
      },
    ],
  },
  {
    path: '/random-date-generator',
    title: 'Random Date Generator: Pick Dates & Weekdays | RandomPickFlow',
    description:
      'Free random date generator. Pick random dates between two dates, generate weekdays or weekends only, format in ISO or US style, and export date batches.',
    heading: 'Random Date Generator',
    summary:
      'Pick random dates across custom date ranges with weekday, weekend, and format filters.',
    intro:
      'Pick fair random dates across any calendar window with our free random date generator. Filter by weekdays or weekends, pick past or future dates, generate multiple dates at once, and export formatted date logs.',
    workspaceDescription:
      'Generate 1 to 100 random dates within custom date ranges with weekday-only or weekend-only filters, ISO/US/European formatting, clipboard copy, and CSV export.',
    howToSteps: [
      'Set your Start Date and End Date range, or click quick presets like "This Year", "Next 90 Days", or "Past Decade".',
      'Optionally filter for Weekdays Only or Weekends Only.',
      'Select how many dates to generate (1 to 100) and choose your display format (YYYY-MM-DD, MM/DD/YYYY, or DD/MM/YYYY).',
      'Click Generate Dates to receive fair results and copy or export to CSV.',
    ],
    useCases: [
      { title: 'Software Testing & Mock Data', description: 'Generate realistic timestamp arrays for database seeds, transaction histories, or log testing.' },
      { title: 'Historical & Trivia Challenges', description: 'Pick random historical years or dates for classroom history quizzes and timeline prompts.' },
      { title: 'Auditing & Random Sampling', description: 'Select random fiscal audit dates or quality control inspection days without bias.' },
    ],
    highlights: [
      'Custom date range picker with past and future presets',
      'Weekday-only and weekend-only calendar filters',
      'Multiple standard output formats (ISO, US, European)',
      'Generate 1 to 100 dates in a single batch with CSV export',
    ],
    relatedSlugs: ['random-number-generator', 'dice-roller', 'spin-the-wheel', 'giveaway-picker'],
    faqs: [
      {
        q: 'Can I generate only weekdays or only weekends?',
        a: 'Yes. Check "Weekdays only" to exclude Saturdays and Sundays, or "Weekends only" to pick solely Saturday and Sunday dates.',
      },
    ],
  },
  {
    path: '/pickflow',
    title: 'PickFlow Builder: Multi-Step Decision Workflows | RandomPickFlow',
    description:
      'Chain multiple random picker steps into custom decision workflows. Filter rosters, pick finalists, generate balanced teams, and export results.',
    heading: 'PickFlow Builder',
    summary:
      'Chain multiple decision steps into automated workflows with zero programming required.',
    intro:
      'Design advanced multi-step random decision workflows with our free PickFlow Builder. Import 100 names, draw 20 finalists, divide into 4 balanced squads, assign team captains, and export official receipts in a single seamless flow.',
    workspaceDescription:
      'Build multi-stage decision pipelines combining Name Picker, Team Generator, and Captain Assignment with Smart Import (CSV, Excel, Word, PDF) and stage-by-stage CSV/PDF export.',
    howToSteps: [
      'Add your starting data source: paste entries or import an Excel, CSV, Word, or PDF file.',
      'Add decision stages: choose from Winner Draw, Team Split, Elimination Round, or Captain Assignment.',
      'Configure stage rules (e.g. pick count, balance attributes, keep-apart rules).',
      'Run the full workflow sequentially and export the final stage results to CSV or PDF.',
    ],
    useCases: [
      { title: 'Corporate Hackathons & Tournaments', description: 'Filter registrants, seed tournament brackets, and balance project teams in one pipeline.' },
      { title: 'Multi-Stage Contest Draws', description: 'Draw 50 semi-finalists from thousands of entries, then conduct a final live draw on stream.' },
      { title: 'Classroom Project Assignments', description: 'Select project leaders, pair student teams, and assign random presentation topics simultaneously.' },
    ],
    highlights: [
      'Visual pipeline canvas with drag-and-drop step ordering',
      'Combine multiple tool engines: Name Picker → Team Generator → Captain Picker',
      'Local workflow save and reload for recurring events',
      'Export complete audit reports for every stage of the pipeline',
    ],
    relatedSlugs: ['random-team-generator', 'spin-the-wheel', 'random-name-picker', 'giveaway-picker'],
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
    title: 'Wheel Templates: 12 Ready-to-Spin Presets | RandomPickFlow',
    description:
      'Browse 12 ready-to-spin wheel templates for classrooms, giveaways, dinner decisions, games, and team icebreakers.',
    heading: 'Wheel Templates Library',
    summary:
      'Preview any ready-made picker wheel template or random choice picker preset and start spinning immediately.',
    intro:
      'Browse our curated collection of 12 ready-to-spin picker wheel templates. From classroom rewards and icebreaker questions to dinner decisions, truth or dare, and raffle ticket presets, launch any template into the wheel with one click.',
    howToSteps: [
      'Browse templates by category: Classroom, Events, Social, Work, or Lifestyle.',
      'Click any template card to inspect its slice entries, theme colors, and description.',
      'Click "Load into wheel" to launch the template directly into the live Spin the Wheel workspace.',
      'Customize or add your own names, adjust odds, and spin immediately.',
    ],
    useCases: [
      { title: 'Classroom Icebreakers & Brain Breaks', description: 'Engage students with quick discussion prompts, trivia questions, and movement activities.' },
      { title: 'Dinner & Takeout Decisions', description: 'End evening debates by spinning between pizza, sushi, tacos, burgers, and noodles.' },
      { title: 'Game Night Mini-Games', description: 'Add instant suspense with Truth or Dare, charades prompts, or trivia point multipliers.' },
    ],
    highlights: [
      '12 curated templates across Classroom, Events, Social, Work, and Lifestyle',
      'One-click launch directly into the Spin the Wheel workspace',
      'Fully customizable entries, slice colors, and sound effects',
    ],
    relatedSlugs: ['spin-the-wheel', 'random-name-picker', 'yes-or-no-wheel', 'pickflow'],
    faqs: [
      {
        q: 'Can I customize template entries after loading them into the wheel?',
        a: 'Yes. Once a template is loaded into the wheel workspace, you can edit, add, or delete any slices freely.',
      },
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
      'How RandomPickFlow handles local browser storage, imported files, classroom lists, and optional cookies.',
    heading: 'Privacy Policy',
    summary:
      'Last updated: November 2026 · randompickflow.online',
    bodyHtml:
      `<p style="color:#334155;line-height:1.7;margin:0 0 16px;">RandomPickFlow is built to keep your data private and on your own device. Core picker tools, including Spin the Wheel, Random Team Generator, Classroom Random Picker, and PickFlow Builder, run directly inside your web browser with no account or sign-up required.</p>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">1. Browser Storage &amp; Imported Files</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">Your wheel entries, saved wheels, style presets, classroom rosters, student participation counts, and PickFlow workflows are saved privately on your device. Files imported through Smart Import (such as spreadsheets, text files, documents, or photos) are read directly by your web browser and are never uploaded to any server.</p></section>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">2. Student &amp; Participant Privacy</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">We treat participant names, classroom rosters, and uploaded lists with strict confidentiality. RandomPickFlow never sells, collects, or shares participant names or roster contents with analytics or advertising services. When you choose to create a shareable wheel link, the entries are kept directly inside the link address itself so they are not sent to our servers, and only after you confirm that no private information is included.</p></section>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">3. Analytics &amp; Usage Measurement</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">We use anonymous product analytics to understand general tool usage and improve site reliability. Analytics cookies and measurement pings only activate if you choose to accept optional cookies. If you decline or withdraw consent, analytics is immediately turned off. We track only high-level, aggregate statistics (such as tool type, spin counts, or export formats) and never your entries, participant names, or uploaded files.</p></section>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">4. Cookies &amp; Choices</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0 0 10px;">We keep cookie usage minimal and transparent:</p>` +
      `<ul style="margin:0;padding-left:20px;line-height:1.7;color:#475569;font-size:14px;">` +
      `<li><strong>Essential Storage:</strong> Required for core website features, such as remembering your light or dark theme and keeping your saved wheels and rosters on this device.</li>` +
      `<li><strong>Analytics Cookies (Optional):</strong> Measures aggregate, anonymous website traffic to help us improve tool performance. Active only when you grant permission.</li>` +
      `<li><strong>Advertising Cookies (Optional):</strong> When advertising is active, third-party partners like Google use cookies to serve non-intrusive ads based on prior visits to this or other websites. You can manage personalized ad preferences through <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" style="color:#7c3aed;">Google Ads Settings</a>, <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer" style="color:#7c3aed;">Google My Ad Center</a>, or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" style="color:#7c3aed;">AboutAds.info</a>. In regions requiring certified consent (such as the EEA, UK, and Switzerland), an approved consent notice provides granular choice before any ads are served. Ads never overlay the spinning wheel, action buttons, or winner announcements.</li>` +
      `</ul></section>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">5. Contact &amp; Support</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">If you have any questions about this Privacy Policy or your data choices, please reach out via our <a href="/contact" style="color:#7c3aed;">Contact page</a> or email us directly at <a href="mailto:hello@randompickflow.online" style="color:#7c3aed;font-weight:600;">hello@randompickflow.online</a>.</p></section>`,
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service | RandomPickFlow',
    description:
      'Terms governing the free use of RandomPickFlow random selection tools and workflows.',
    heading: 'Terms of Service',
    summary: 'Last updated: November 2026 · randompickflow.online',
    bodyHtml:
      `<p style="color:#334155;line-height:1.7;margin:0 0 16px;">By accessing or using RandomPickFlow (randompickflow.online), you agree to these Terms of Service. Core tools are provided free of charge for educational, personal, creative, and business decision-making.</p>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">1. Fairness &amp; Acceptable Use</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">Random selections are generated directly in your browser using secure, unbiased randomization. When organizing regulated promotions, sweepstakes, or legal raffles, you are responsible for following applicable local laws and verifying eligibility rules independently.</p></section>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">2. Saved Data Responsibility</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">Because saved wheels, classroom lists, and workflows are stored in your browser, clearing your browser data may delete saved items. Use the built-in backup, CSV, or PDF export options to keep copies of important lists.</p></section>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">3. Availability</h2>` +
      `<p style="color:#334155;line-height:1.7;margin:0;">RandomPickFlow is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind.</p></section>`,
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy | RandomPickFlow',
    description:
      'Details on essential browser storage and optional cookies on RandomPickFlow.',
    heading: 'Cookie Policy',
    summary: 'Last updated: November 2026 · randompickflow.online',
    bodyHtml:
      `<p style="color:#334155;line-height:1.7;margin:0;">Detailed cookie and data practice information is consolidated directly in our <a href="/privacy-policy" style="color:#7c3aed;font-weight:600;">Privacy Policy</a>. Core picker tools run directly on your device using essential storage for theme preferences and saved wheels. Optional analytics or advertising cookies only activate with your explicit permission.</p>`,
  },
  {
    path: '/about',
    title: 'About RandomPickFlow | RandomPickFlow',
    description:
      'Learn how RandomPickFlow builds fast, fair, and easy-to-use random selection tools for everyone.',
    heading: 'About RandomPickFlow',
    summary: 'Last updated: November 2026 · randompickflow.online',
    bodyHtml:
      `<p style="color:#334155;line-height:1.7;margin:0 0 16px;">RandomPickFlow (randompickflow.online) is a free random selection platform built for teachers, content creators, event hosts, teams, and everyday decision-makers.</p>` +
      `<section style="margin-top:24px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">Design Principles</h2>` +
      `<ul style="margin:0;padding-left:20px;line-height:1.8;color:#334155;">` +
      `<li><strong>Ready Right Away:</strong> Every tool works the moment the page opens with no sign-up walls or hidden steps.</li>` +
      `<li><strong>Fair Results:</strong> Every pick is unbiased and genuinely random. Whenever weighted odds or classroom fairness tracking are turned on, the interface shows it clearly.</li>` +
      `<li><strong>Built for Privacy:</strong> Your participant lists, imported files, and student rosters stay on your device by default.</li>` +
      `<li><strong>Respectful Advertising:</strong> Any future ads stay strictly outside spinning controls, winner announcements, and presentation mode.</li>` +
      `</ul></section>`,
  },
  {
    path: '/contact',
    title: 'Contact & Support | RandomPickFlow',
    description:
      'Reach out with bug reports, accessibility feedback, sponsorship inquiries, or feature suggestions for RandomPickFlow.',
    heading: 'Contact & Support',
    summary: 'Last updated: November 2026 · randompickflow.online',
    bodyHtml:
      `<p style="color:#334155;line-height:1.7;margin:0 0 16px;">Have feedback, spotted an issue, or want to discuss sponsorships? You can email us directly at <a href="mailto:hello@randompickflow.online" style="color:#7c3aed;font-weight:600;">hello@randompickflow.online</a> or use the interactive contact form on this page to draft your inquiry in your email client.</p>` +
      `<section style="margin-top:20px;"><h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 8px;">Supported Inquiry Topics</h2>` +
      `<ul style="margin:0;padding-left:20px;line-height:1.8;color:#334155;">` +
      `<li>Feature Suggestions</li>` +
      `<li>Bug Reports</li>` +
      `<li>Classroom &amp; Educator Support</li>` +
      `<li>Sponsorship Inquiries</li>` +
      `<li>Privacy Questions</li>` +
      `</ul></section>`,
  },
  {
    path: '/wheel-of-names-alternative',
    title: 'Free Wheel of Names Alternative | RandomPickFlow',
    description:
      'Compare RandomPickFlow vs Wheel of Names and Picker Wheel: 6 reveal styles, PDF/Word/Excel import, balanced teams, and zero login.',
    heading: 'The Modern Wheel of Names Alternative',
    summary:
      'Objective feature comparison and 30-second migration guide between RandomPickFlow, Wheel of Names, and Picker Wheel.',
    intro:
      'Looking for a better, more flexible wheel spinner? RandomPickFlow builds on everything you expect from tools like Wheel of Names and Picker Wheel—then adds 6 exciting reveal styles, multi-format file import (PDF, Excel, Word), balanced team generation, and strict device-only privacy.',
    howToSteps: [
      'Copy your existing participant list from Wheel of Names, a spreadsheet, or a document.',
      'Paste directly into the Entries list on RandomPickFlow, or click Smart Import to drop a PDF, Word, or Excel file.',
      'Select your reveal mode (Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, or Spotlight), adjust weights if needed, and spin with zero delay.',
    ],
    useCases: [
      { title: 'Classroom cold-calling', description: 'Track participation fairness across class periods so every student is called before anyone repeats.' },
      { title: 'Creator & raffle draws', description: 'Conduct transparent prize drawings with downloadable timestamped receipts and backup winners.' },
      { title: 'Workplace standups & teams', description: 'Pick daily meeting facilitators in seconds using rapid Name Shuffle or build balanced teams by role.' },
    ],
    highlights: [
      '6 distinct reveal styles: Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight',
      'Smart Import supporting CSV, TXT, Excel (.xlsx), Word (.docx), PDF, and photos via OCR',
      'Integrated balanced team generation with captains and pairing rules',
      'Classroom Fairness Mode and discussion Question Bank integration',
      'Private browser processing with zero sign-up or accounts required',
    ],
    comparisonTable: [
      {
        feature: 'Reveal Modes',
        rpf: '6 modes: Wheel, Mystery Box, Slot Machine, Card Flip, Shuffle, Spotlight',
        won: '1 mode: Spinning Wheel only',
        pw: '1 mode: Spinning Wheel only',
      },
      {
        feature: 'Smart Document Import',
        rpf: 'CSV, TXT, Excel (.xlsx), Word (.docx), PDF, Google Sheets, OCR Photos',
        won: 'Plain text & Google Sheets',
        pw: 'Plain text only',
      },
      {
        feature: 'Team & Group Generator',
        rpf: 'Built-in balanced teams by role/skill, captain selection & pairing rules',
        won: 'Not available',
        pw: 'Separate basic tool',
      },
      {
        feature: 'Multi-Step Workflows (PickFlow)',
        rpf: 'Chain selection steps (Draw Winner → Form Teams → Assign Captains → Export)',
        won: 'Not available',
        pw: 'Not available',
      },
      {
        feature: 'Classroom Fairness Tracking',
        rpf: 'Fairness Mode tracks pick frequency so every student is called equitably',
        won: 'Basic slice elimination only',
        pw: 'Basic elimination only',
      },
      {
        feature: 'Question Banks & Prompts',
        rpf: 'Pair chosen names with random discussion prompts or quiz questions',
        won: 'Not available',
        pw: 'Not available',
      },
      {
        feature: 'Account Requirement',
        rpf: 'Zero sign-up required; all lists stored privately on your device',
        won: 'Account needed for cloud wheel saves',
        pw: 'Account needed for cloud wheel saves',
      },
      {
        feature: 'Giveaway & Raffle Receipts',
        rpf: 'Downloadable PDF receipts with timestamp, primary & backup winners',
        won: 'Basic winner modal text',
        pw: 'Basic winner modal text',
      },
      {
        feature: 'Weighted Odds Transparency',
        rpf: 'Visual slice proportional scaling + clear on-wheel weighted indicators',
        won: 'Basic weight scaling',
        pw: 'Basic weight scaling',
      },
      {
        feature: 'Export Options',
        rpf: 'CSV, PDF reports, PNG Winner Cards, clipboard formatted text',
        won: 'Copy to clipboard / basic text',
        pw: 'Copy to clipboard',
      },
    ],
    relatedSlugs: ['spin-the-wheel', 'random-name-picker', 'random-team-generator', 'classroom-picker', 'giveaway-picker'],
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
  // --- Seasonal Tools (Christmas 2026 & Happy New Year 2027) ---
  {
    path: '/seasonal-tools',
    title: 'Seasonal Tools: Christmas & New Year 2027 | RandomPickFlow',
    description:
      'Free seasonal tools for Christmas 2026 and Happy New Year 2027: Secret Santa, holiday wishes, greeting cards, resolution wheel, and countdowns.',
    heading: 'Seasonal Tools',
    summary:
      'Explore free, privacy-first holiday tools for Christmas 2026 and Happy New Year 2027.',
    intro:
      'Celebrate the holiday season with RandomPickFlow’s Seasonal Tools. From organizing private Secret Santa draws and generating multilingual New Year wishes to crafting photo greeting cards and tracking live countdowns, every tool operates 100% in your browser.',
    howToSteps: [
      'Select an active event collection: Christmas 2026 or Happy New Year 2027.',
      'Choose a specialized tool such as the Secret Santa Generator or Countdown Clock.',
      'Customize names, messages, or rules directly in your browser.',
      'Export or share your greeting cards, assignments, and party results.',
    ],
    useCases: [
      {
        title: 'Holiday Family Gatherings',
        description: 'Organize gift exchanges, draw party dares, and celebrate together with live holiday countdowns.',
      },
      {
        title: 'Office Holiday Celebrations',
        description: 'Coordinate workplace Secret Santa drawings and professional holiday wishes without collecting email addresses.',
      },
      {
        title: 'Social Media Greetings',
        description: 'Design custom 2027 photo frames and personalized greeting cards for WhatsApp and Instagram.',
      },
    ],
    highlights: [
      '100% private in-browser processing with zero account registration',
      'Two complete event collections: Christmas 2026 and Happy New Year 2027',
      'Instant digital sharing via WhatsApp, Web Share, and high-res PNG downloads',
      'Accessible, mobile-optimized tools with responsive countdown clocks',
    ],
    relatedSlugs: ['christmas-2026', 'happy-new-year-2027', 'secret-santa-generator', 'new-year-countdown'],
    faqs: [
      {
        q: 'What are Seasonal Tools on RandomPickFlow?',
        a: 'Seasonal Tools is a permanent category on RandomPickFlow featuring specialized tools for seasonal holidays like Christmas and New Year.',
      },
      {
        q: 'Do I need an account to use seasonal tools?',
        a: 'No. All seasonal tools are completely free to use with zero registration or accounts required.',
      },
      {
        q: 'Are my uploaded photos or lists stored on your servers?',
        a: 'No. All photo editing and participant drawing run locally in your web browser. Your data is never transmitted to our servers.',
      },
    ],
  },
  {
    path: '/christmas-2026',
    title: 'Christmas 2026: Secret Santa, Wishes & Tools | RandomPickFlow',
    description:
      'Celebrate Christmas 2026 with free online tools: Secret Santa generator, holiday wishes, card maker, gift ideas, party games, and countdown.',
    heading: 'Christmas 2026 Tools',
    summary:
      'Complete suite of Christmas 2026 tools: Secret Santa, wishes generator, card maker, gift picker, party games, and countdown.',
    intro:
      'Welcome to the Christmas 2026 celebration hub on RandomPickFlow. Organize Secret Santa gift exchanges with exclusion rules, browse original holiday wishes, design custom photo greeting cards, find curated gift ideas, play festive party games, and watch the live countdown.',
    howToSteps: [
      'Select any of our 6 Christmas tools: Secret Santa, Wishes Generator, Card Maker, Countdown, Gift Picker, or Party Games.',
      'Customize participants, messages, and photos directly in your browser.',
      'Share personalized greetings with loved ones or download high-res cards.',
    ],
    useCases: [
      { title: 'Family Christmas Celebrations', description: 'Draw Secret Santa names and count down to Santa’s arrival together.' },
      { title: 'Workplace Holiday Parties', description: 'Play festive trivia, break the ice with holiday dares, and exchange gifts.' },
      { title: 'Long-Distance Holiday Wishes', description: 'Send personalized digital greeting cards with animated confetti.' },
    ],
    highlights: [
      'Secret Santa Generator with custom exclusion rules and tap-to-reveal mode',
      'Christmas Greeting Card Maker with local photo upload and high-res export',
      'Live Christmas Countdown clock with timezone selector and snow animation',
      'Original holiday wishes across 5 recipient relationships, 7 styles, and 9 languages',
    ],
    relatedSlugs: ['secret-santa-generator', 'christmas-wishes-generator', 'christmas-greeting-card-maker', 'christmas-countdown', 'christmas-gift-picker', 'christmas-party-games', 'happy-new-year-2027'],
    faqs: [
      {
        q: 'What Christmas tools are available on RandomPickFlow?',
        a: 'We offer Secret Santa Generator, Christmas Wishes Generator, Greeting Card Maker, Christmas Countdown, Gift Picker, and Party Games.',
      },
      {
        q: 'Can I draw Secret Santa names without email addresses?',
        a: 'Yes. Our Secret Santa tool requires no email addresses and provides private tap-to-reveal cards on your screen.',
      },
    ],
  },
  {
    path: '/secret-santa-generator',
    title: 'Free Secret Santa Generator: Draw Names | RandomPickFlow',
    description:
      'Free online Secret Santa generator with exclusion rules and no email required. Draw Christmas gift exchange names with private tap-to-reveal.',
    heading: 'Secret Santa Generator',
    summary:
      'Private, fair Secret Santa name drawings with custom exclusions and zero registration.',
    intro:
      'Organize your Christmas 2026 gift exchange effortlessly. Add participant names, set optional exclusion rules (like preventing couples from drawing each other), and draw unique Secret Santa matches instantly. Every participant can privately view their assigned recipient on your device or share individually without revealing all assignments.',
    workspaceDescription:
      'Run private Secret Santa matching with custom exclusion rules, optional budget and exchange date notes, tap-to-reveal assignment cards, sound effects, and clipboard copy.',
    howToSteps: [
      'Enter or paste participant names (one per line, comma-separated, or loaded from a list).',
      'Optionally set exclusion rules to prevent specific participants from drawing each other.',
      'Set an optional suggested gift budget and exchange date.',
      'Click "Draw Secret Santa Matches" to run our cryptographically fair matching algorithm.',
      'Let participants privately reveal their assignment one-by-one, or export the assignment log.',
    ],
    useCases: [
      { title: 'Office & Workplace Teams', description: 'Set up department gift exchanges with budget caps and prevent co-leads from drawing each other.' },
      { title: 'Family Christmas Gatherings', description: 'Keep holiday gift giving affordable by ensuring each family member buys for exactly one person.' },
      { title: 'Friend Circles & Communities', description: 'Coordinate holiday gift swaps quickly with local private reveal and zero sign-up required.' },
    ],
    highlights: [
      'Cryptographically fair derangement matching: no participant ever draws themselves',
      'Custom exclusion rules with automatic validation of impossible matching constraints',
      'Private individual reveal mode: hide assignments behind tap-to-reveal cards',
      'Downloadable assignments and clean copy-paste summary',
    ],
    relatedSlugs: ['random-name-picker', 'christmas-gift-picker', 'christmas-party-games', 'classroom-picker'],
    faqs: [
      {
        q: 'Can I use this Secret Santa generator without email or account sign-up?',
        a: 'Yes. RandomPickFlow requires zero registration or email. All matching runs privately in your browser with private tap-to-reveal cards.',
      },
      {
        q: 'How do exclusion rules work?',
        a: 'Exclusion rules allow you to specify participants who cannot draw one another (for example, spouses or siblings).',
      },
    ],
  },
  {
    path: '/christmas-wishes-generator',
    title: 'Merry Christmas 2026 Wishes & Messages | RandomPickFlow',
    description:
      'Generate Merry Christmas 2026 wishes. Browse heartfelt, funny, romantic, and professional messages, quotes, and WhatsApp greetings.',
    heading: 'Christmas Wishes Generator',
    summary:
      'Heartfelt, funny, and professional Christmas wishes and messages for every loved one.',
    intro:
      'Find the perfect words for Christmas 2026. Explore hundreds of original Christmas wishes, messages, quotes, and greetings tailored for friends, family, parents, colleagues, clients, and loved ones. Personalize with sender and recipient names, copy with one click, or turn your wish into a beautiful digital greeting card.',
    workspaceDescription:
      'Filter curated Christmas wishes by relationship and tone, personalize sender and recipient names, and copy or share directly to WhatsApp.',
    howToSteps: [
      'Select your recipient relationship (Friends, Family, Parents, Partner, Boss, Client, etc.).',
      'Choose your preferred tone: Heartfelt, Short, Funny, Inspirational, Romantic, or Professional.',
      'Optionally type the recipient and sender names to personalize the message.',
      'Browse through curated wishes or click "Random Wish" for instant inspiration.',
      'Copy to clipboard, share directly via WhatsApp, or click "Create Greeting Card".',
    ],
    useCases: [
      { title: 'Holiday Cards & Gift Tags', description: 'Find short, warm messages to handwrite inside physical cards or attach to gifts.' },
      { title: 'WhatsApp & Social Status', description: 'Copy festive Instagram captions and WhatsApp greeting messages with holiday emojis.' },
      { title: 'Professional Corporate Greetings', description: 'Polite, respectful holiday greetings for clients, business partners, and employees.' },
    ],
    highlights: [
      'Over 80 curated original Christmas wishes across 5 recipient relationships, 7 styles, and 9 languages',
      'Live name personalization: instantly see sender and recipient names woven into the wish',
      'One-click copy to clipboard with festive formatting and WhatsApp share integration',
    ],
    relatedSlugs: ['christmas-greeting-card-maker', 'secret-santa-generator', 'christmas-countdown', 'new-year-wishes-generator'],
    faqs: [
      {
        q: 'Can I customize the Christmas wishes with my own name?',
        a: 'Yes. Type your name and the recipient’s name in the personalization inputs, and the generator dynamically updates the message.',
      },
      {
        q: 'Can I share a Christmas wish directly to WhatsApp?',
        a: 'Yes. Click the "Share to WhatsApp" button to open WhatsApp with your chosen personalized message pre-filled.',
      },
    ],
  },
  {
    path: '/christmas-greeting-card-maker',
    title: 'Free Christmas Card Maker 2026 & Download | RandomPickFlow',
    description:
      'Design free Merry Christmas 2026 greeting cards online. Add your photo, customize festive text, choose templates, and download PNG or JPEG.',
    heading: 'Christmas Greeting Card Maker',
    summary:
      'Create custom Christmas 2026 greeting cards with photo upload, festive fonts, and instant export.',
    intro:
      'Design stunning, high-resolution Christmas greeting cards for 2026 in seconds. Choose from elegant festive templates, personalize the greeting text and names, optionally add a family photo, and download your card for free. All photo rendering happens locally in your browser to keep your pictures completely private.',
    workspaceDescription:
      'Design Christmas 2026 greeting cards from 5 holiday templates with local photo upload, zoom/position controls, custom text, PNG/JPEG download, and shareable greeting links.',
    howToSteps: [
      'Choose a holiday template (Traditional Red & Gold, Snowy Evergreen, Midnight Sparkle, etc.).',
      'Enter the recipient name, sender name, and your custom Christmas message.',
      'Optionally upload a photo and adjust zoom and position.',
      'Customize fonts, colors, and holiday borders in the live card preview.',
      'Download as a high-resolution PNG or JPEG, or generate a private personalized greeting link.',
    ],
    useCases: [
      { title: 'Personalized Family Cards', description: 'Upload a family portrait, add a warm holiday greeting, and share high-res cards with relatives.' },
      { title: 'Virtual Holiday Greetings', description: 'Send text-based personalized greeting links that animate beautifully when opened by friends.' },
      { title: 'Social Media & WhatsApp Stories', description: 'Create perfectly proportioned holiday cards to post on Instagram stories and status updates.' },
    ],
    highlights: [
      '5 handcrafted holiday design templates with festive typography and border ornaments',
      'Local client-side photo upload and zoom/position canvas controls: your photos never leave your device',
      'Instant high-resolution PNG and JPEG download',
      'Shareable personalized greeting link with confetti burst when opened by the recipient',
    ],
    relatedSlugs: ['christmas-wishes-generator', 'christmas-countdown', 'new-year-photo-maker', 'new-year-wishes-with-name'],
    faqs: [
      {
        q: 'Do my uploaded photos get saved on a server?',
        a: 'No. All photo processing and card rendering happen strictly inside your browser using HTML5 Canvas.',
      },
      {
        q: 'Is there a watermark on downloaded Christmas cards?',
        a: 'No. RandomPickFlow generates clean, professional cards without obtrusive watermarks.',
      },
    ],
  },
  {
    path: '/christmas-countdown',
    title: 'Christmas Countdown 2026: Days Until Xmas | RandomPickFlow',
    description:
      'Track days, hours, minutes, and seconds until Christmas Day 2026. Live countdown timer with local timezones, fullscreen mode, and snow.',
    heading: 'Christmas Countdown 2026',
    summary:
      'Live countdown clock to Christmas Day 2026 with timezone selection and festive snow animation.',
    intro:
      'Watch the excitement build for Christmas 2026. Track the exact days, hours, minutes, and seconds remaining until December 25, 2026. Features automatic local timezone detection, global city selection, gentle holiday snowfall, fullscreen display mode for classrooms and parties, and celebration animations on Christmas Day.',
    workspaceDescription:
      'Track days, hours, minutes, and seconds until December 25, 2026 with automatic local timezone detection, global city selector, snowfall toggle, and fullscreen mode.',
    howToSteps: [
      'View the live ticking clock showing days, hours, minutes, and seconds until Christmas.',
      'Check your detected local timezone or select any major global timezone from the dropdown.',
      'Toggle Fullscreen mode for classroom displays, holiday parties, or festive desktop ambiance.',
      'Toggle the snowfall effect on or off to your preference.',
      'Share the live countdown link with family, students, or colleagues.',
    ],
    useCases: [
      { title: 'Classroom & School Displays', description: 'Project the fullscreen countdown on smartboards to build excitement for holiday breaks.' },
      { title: 'Office Holiday Parties', description: 'Display the live festive clock on party screens as the holiday season approaches.' },
      { title: 'Family Holiday Anticipation', description: 'Check the countdown daily with kids to track how many sleeps until Santa arrives.' },
    ],
    highlights: [
      'Live second-by-second countdown to December 25, 2026 at 00:00:00',
      'Automatic local timezone detection with support for major global timezones',
      'Immersive fullscreen mode with festive typography',
      'Subtle animated snowfall toggle',
    ],
    relatedSlugs: ['new-year-countdown', 'secret-santa-generator', 'christmas-wishes-generator', 'christmas-party-games'],
    faqs: [
      {
        q: 'How many days until Christmas 2026?',
        a: 'The countdown clock updates live every second based on your local timezone, showing exact days, hours, minutes, and seconds remaining.',
      },
      {
        q: 'Can I change the timezone on the Christmas countdown?',
        a: 'Yes. Use the timezone dropdown to view the countdown for New York, London, Tokyo, Sydney, Paris, and other cities.',
      },
    ],
  },
  {
    path: '/christmas-gift-picker',
    title: 'Christmas Gift Ideas 2026: Free Picker | RandomPickFlow',
    description:
      'Find holiday presents with our free Christmas gift picker and gift wheel. Filter ideas by budget and recipient for Secret Santa and family.',
    heading: 'Christmas Gift Picker',
    summary:
      'Discover thoughtful holiday gift ideas by budget, relationship, and interests or spin the gift wheel.',
    intro:
      'Take the stress out of holiday shopping with our Christmas Gift Picker. Filter hundreds of creative gift ideas by budget, recipient relationship, and interests, or spin the interactive Christmas Gift Wheel to break decision paralysis and discover unique gifts for Secret Santa, family, friends, and co-workers.',
    workspaceDescription:
      'Filter holiday gift ideas by recipient, budget tier, and interests, or load your filtered list into the interactive Christmas Gift Wheel with sound effects.',
    howToSteps: [
      'Select your recipient (Secret Santa, Mom, Dad, Friend, Co-worker, Partner, or Kids).',
      'Filter by budget tier (Under $15, $15–$30, $30–$75, or $75+).',
      'Select interest categories (Tech, Cozy, Gourmet, Creative, Games, etc.).',
      'Click "Find Gift Ideas" for instant curated suggestions with helpful buying tips.',
      'Or click "Spin the Gift Wheel" to let chance pick the winning gift idea with festive sound effects!',
    ],
    useCases: [
      { title: 'Secret Santa Budget Matching', description: 'Find thoughtful, budget-compliant gifts under $15 or $25 that anyone will appreciate.' },
      { title: 'Hard-to-Shop-For Relatives', description: 'Get fresh, practical gift recommendations for parents, in-laws, and teens.' },
      { title: 'Last-Minute Shopping Ideas', description: 'Quickly generate creative experiential or easily sourced holiday presents.' },
    ],
    highlights: [
      'Database of practical, crowd-pleasing gift suggestions categorized by price and recipient',
      'Interactive Christmas Gift Wheel: loads filtered ideas into our spinning wheel engine',
      'Helpful buying tips and budget estimation tags',
    ],
    relatedSlugs: ['secret-santa-generator', 'spin-the-wheel', 'christmas-party-games', 'new-year-resolution-wheel'],
    faqs: [
      {
        q: 'Are the gift suggestions tied to specific affiliate sponsors?',
        a: 'No. All gift suggestions are unbiased, practical recommendations designed to inspire your shopping.',
      },
      {
        q: 'Can I add my own gift ideas into the Christmas Gift Wheel?',
        a: 'Yes. Once loaded into the wheel, you can freely edit, add, or remove entries to match your exact options.',
      },
    ],
  },
  {
    path: '/christmas-party-games',
    title: 'Christmas Party Games 2026: Trivia & Wheel | RandomPickFlow',
    description:
      'Play free online Christmas party games for family and office parties: Christmas trivia, holiday truth or dare, charades, and party wheel.',
    heading: 'Christmas Party Games',
    summary:
      'Holiday truth or dare, festive trivia, charades, challenges, and party wheel for holiday gatherings.',
    intro:
      'Keep your holiday gathering entertaining and lively. RandomPickFlow’s Christmas Party Games hub brings together festive Truth or Dare, Christmas Trivia with live scoring, Holiday Charades and Pictionary prompts, Minute-to-Win-It challenges, and a dedicated Christmas Party Wheel for turns, toasts, and dares.',
    workspaceDescription:
      'Play 5 holiday party game modes—Christmas Trivia, Truth or Dare, Holiday Charades, Challenges, and Party Wheel—with family-friendly filtering, turn timer, and sound effects.',
    howToSteps: [
      'Choose your game mode: Christmas Trivia, Truth or Dare, Holiday Charades, Challenges, or Party Wheel.',
      'Select family-friendly or adult/office difficulty settings.',
      'Click to draw random cards or spin the wheel to select players and activities.',
      'Track scores in Trivia mode or use the built-in timer for charades and challenges.',
      'Play smoothly on mobile, tablet, or projected on a TV screen for group fun.',
    ],
    useCases: [
      { title: 'Office Holiday Gatherings', description: 'Break the ice with festive trivia questions, collaborative challenges, and party wheel dares.' },
      { title: 'Christmas Eve Family Nights', description: 'Entertain multi-generational family groups with clean, hilarious charades and song prompts.' },
      { title: 'Virtual Holiday Parties', description: 'Share your screen on Zoom or Teams to run trivia rounds and live wheel spins.' },
    ],
    highlights: [
      '5 interactive party game modes in one accessible web application',
      'Curated holiday trivia bank covering Christmas movies, music, traditions, and geography',
      'Truth or Dare cards with clean family-friendly and lively party modes',
      'Charades word generator with 60-second turn timer',
    ],
    relatedSlugs: ['dice-roller', 'coin-flip', 'random-team-generator', 'new-year-party-games'],
    faqs: [
      {
        q: 'Are these Christmas party games suitable for kids and families?',
        a: 'Yes. All game modes include a Family-Friendly toggle that ensures prompts, trivia, and dares are wholesome for all ages.',
      },
      {
        q: 'Do guests need to download an app or register to play?',
        a: 'No. The party games run entirely in any web browser without downloads, accounts, or fees.',
      },
    ],
  },
  {
    path: '/happy-new-year-2027',
    title: 'Happy New Year 2027: Wishes, Cards & Tools | RandomPickFlow',
    description:
      'Ring in 2027 with free New Year tools: multilingual wishes, personalized greeting cards, photo frames, live countdown, and resolution wheel.',
    heading: 'Happy New Year 2027 Tools',
    summary:
      'Complete suite of Happy New Year 2027 tools: wishes, photo maker, countdown clock, resolution wheel, and party games.',
    intro:
      'Celebrate Happy New Year 2027 with RandomPickFlow. Explore original multilingual New Year wishes, design custom 2027 greeting cards with your name, frame your celebration photos, spin the New Year resolution wheel, play party games, and watch the live midnight countdown with fireworks and confetti.',
    howToSteps: [
      'Choose a New Year tool: Wishes Generator, Wishes With Name, Photo Maker, Countdown Clock, Resolution Wheel, or Party Games.',
      'Customize with your name, photos, or preferred language.',
      'Download high-res graphics or share directly to WhatsApp and social media.',
    ],
    useCases: [
      { title: 'Midnight WhatsApp Greetings', description: 'Broadcast fresh, heartwarming 2027 messages to friends and family groups.' },
      { title: 'New Year’s Eve Living Room Parties', description: 'Display the live synchronized midnight countdown clock on your TV.' },
      { title: 'Personal Goal Setting', description: 'Spin the resolution wheel to lock in achievable ambitions for fitness, career, and habits.' },
    ],
    highlights: [
      'Original multilingual New Year wishes in 9 languages: English, Hindi, Telugu, Tamil, and more',
      'Personalized 2027 Greeting Cards and Photo Frames with local in-browser processing',
      'Accurate live New Year Countdown clock with global timezone support and midnight celebration',
      'Interactive 2027 Resolution Wheel covering fitness, career, savings, and wellness',
    ],
    relatedSlugs: ['new-year-wishes-generator', 'new-year-wishes-with-name', 'new-year-countdown', 'new-year-resolution-wheel', 'new-year-photo-maker', 'new-year-party-games', 'christmas-2026'],
    faqs: [
      {
        q: 'What New Year 2027 tools are available on RandomPickFlow?',
        a: 'We provide multilingual New Year Wishes, Wishes With Name card maker, 2027 Photo Maker, Countdown Clock, Resolution Wheel, and NYE Party Games.',
      },
      {
        q: 'Can I generate Happy New Year wishes in regional Indian languages?',
        a: 'Yes. We provide curated native-script greetings in Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Spanish.',
      },
    ],
  },
  {
    path: '/new-year-wishes-generator',
    title: 'Happy New Year 2027 Wishes in 9 Languages | RandomPickFlow',
    description:
      'Generate Happy New Year 2027 wishes and quotes in English, Hindi, Telugu, Tamil, Spanish, and more for friends, family, and colleagues.',
    heading: 'New Year Wishes Generator',
    summary:
      'Original Happy New Year 2027 wishes in English, Hindi, Telugu, Tamil, and more languages.',
    intro:
      'Welcome 2027 with warm, inspiring, and original New Year wishes. Explore carefully reviewed messages across multiple categories (Inspirational, Short, Funny, Romantic, and Professional) and authentic multilingual greetings in English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Spanish. Personalize with names and share instantly.',
    workspaceDescription:
      'Browse curated Happy New Year 2027 wishes across 9 languages and multiple tones, personalize with names, and copy or share directly to WhatsApp.',
    howToSteps: [
      'Select your preferred language (English, Hindi, Telugu, Tamil, Spanish, etc.).',
      'Choose the recipient category (Friends, Family, Parents, Colleagues, Clients, or Loved Ones).',
      'Select a tone: Inspirational, Funny, Short & Sweet, Professional, or Emotional.',
      'Optionally type names to personalize the message.',
      'Copy to clipboard, share directly to WhatsApp, or turn it into a 2027 digital greeting card.',
    ],
    useCases: [
      { title: 'Midnight WhatsApp Broadcasts', description: 'Send fresh, non-cliché Happy New Year 2027 messages to friends and family.' },
      { title: 'Professional Corporate Greetings', description: 'Warm, respectful New Year wishes for clients, team members, and supervisors.' },
      { title: 'Authentic Regional Language Greetings', description: 'Send genuine native-script greetings in Hindi, Telugu, Tamil, and other languages.' },
    ],
    highlights: [
      'Over 100 original New Year wishes across 9 languages and 6 tones',
      'Accurate regional language scripts: Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Spanish',
      'Dynamic name personalization: weave sender and recipient names into the text',
      'One-click copy and formatted WhatsApp sharing',
    ],
    relatedSlugs: ['new-year-wishes-with-name', 'new-year-countdown', 'new-year-resolution-wheel', 'christmas-wishes-generator'],
    faqs: [
      {
        q: 'Are the multilingual New Year wishes accurate native translations?',
        a: 'Yes. All regional language greetings are curated in native scripts for cultural warmth.',
      },
      {
        q: 'Can I copy and send these wishes to my WhatsApp contacts?',
        a: 'Yes. Click the WhatsApp icon to open a pre-formatted message or use the Copy button.',
      },
    ],
  },
  {
    path: '/new-year-wishes-with-name',
    title: 'New Year 2027 Wishes With Name Card Maker | RandomPickFlow',
    description:
      'Create personalized Happy New Year 2027 wishes with your name. Pick 2027 card templates, download high-res PNGs, or share greeting links.',
    heading: 'New Year Wishes With Name',
    summary:
      'Create personalized Happy New Year 2027 greeting cards with your name and custom messages.',
    intro:
      'Send a memorable personal greeting for 2027. Enter your name and your recipient’s name, select a festive template (Midnight Gold, Champagne Fireworks, Neon Celebration), choose or write an inspiring message, and generate a customized greeting card. Download as a high-resolution image or share a private animated greeting link.',
    workspaceDescription:
      'Create personalized 2027 greeting cards with sender and recipient names across 5 festive themes, download high-resolution PNG/JPEG images, or share animated greeting links.',
    howToSteps: [
      'Enter your name (Sender) and your friend’s or family member’s name (Recipient).',
      'Choose from premium 2027 design themes (Midnight Gold, Festive Sparkler, Elegant Navy, Fireworks).',
      'Select a pre-written 2027 message or write your own custom greeting.',
      'Preview your personalized card in real-time with festive animations.',
      'Download high-res PNG/JPEG or share a personalized greeting link directly to WhatsApp.',
    ],
    useCases: [
      { title: 'Virtual Greeting Links for Friends', description: 'Send personalized links that open with a confetti celebration and your personal note.' },
      { title: 'High-Resolution Downloadable Cards', description: 'Export crystal-clear images to post on WhatsApp status or print as cards.' },
      { title: 'Corporate & Client Appreciation', description: 'Personalize professional 2027 cards from your team for clients and partners.' },
    ],
    highlights: [
      '5 premium 2027 festive card themes with gold foil and fireworks visual styling',
      'Live dynamic preview with editable typography, fonts, and message text',
      'Instant high-resolution PNG and JPEG download directly in the browser',
      'Interactive personalized greeting links with automated celebration animation on open',
    ],
    relatedSlugs: ['new-year-wishes-generator', 'new-year-photo-maker', 'new-year-countdown', 'christmas-greeting-card-maker'],
    faqs: [
      {
        q: 'How does the personalized greeting link work for recipients?',
        a: 'When your recipient opens your shared link, the greeting card displays your names and custom message with a celebratory confetti burst.',
      },
      {
        q: 'Are personalized greeting links indexed by Google?',
        a: 'No. Parameterized personal links are automatically marked with noindex metadata to protect your privacy.',
      },
    ],
  },
  {
    path: '/new-year-countdown',
    title: 'New Year Countdown 2027: Live Midnight Clock | RandomPickFlow',
    description:
      'Live countdown to Happy New Year 2027. Track days, hours, minutes, and seconds with global timezones, fullscreen mode, and confetti.',
    heading: 'New Year Countdown 2027',
    summary:
      'Live countdown to 2027 with timezone selection, midnight fireworks, and fullscreen party mode.',
    intro:
      'Count down every second to 2027. Experience a live, accurate countdown to midnight January 1, 2027. Features automatic local timezone detection, world timezone selector, fullscreen party display mode, interactive celebratory confetti, and celebration animations when the clock strikes midnight.',
    workspaceDescription:
      'Watch a live second-by-second countdown to midnight January 1, 2027 with global timezone switching, fullscreen party mode, and midnight confetti celebration.',
    howToSteps: [
      'Watch the live ticking clock showing days, hours, minutes, and seconds remaining until 2027.',
      'Check your detected local timezone or choose any global city to follow world midnight celebrations.',
      'Toggle Fullscreen mode for living room TVs, office celebrations, and party projections.',
      'Test celebratory confetti with interactive buttons.',
      'Watch the midnight celebration trigger fireworks, confetti, and festive 2027 greetings.',
    ],
    useCases: [
      { title: 'New Year’s Eve Party Centerpiece', description: 'Connect your laptop to a living room TV or projector for a sleek countdown clock.' },
      { title: 'Global Midnight Tracking', description: 'Switch timezones from Sydney to Tokyo, London, and New York to celebrate as each region rings in 2027.' },
      { title: 'Livestream Overlays & Virtual Bashes', description: 'Streamers and remote teams can feature the clock on stream to count down together.' },
    ],
    highlights: [
      'Real-time synchronized countdown to January 1, 2027 at 00:00:00',
      'Automatic detection of visitor timezone with quick global timezone switcher',
      'Cinema-grade fullscreen mode with dark midnight aesthetic and gold numerals',
      'Automated midnight celebration: multi-stage confetti burst and Happy New Year 2027 graphics',
    ],
    relatedSlugs: ['christmas-countdown', 'new-year-party-games', 'new-year-resolution-wheel', 'new-year-wishes-generator'],
    faqs: [
      {
        q: 'How many days are left until New Year 2027?',
        a: 'The countdown clock updates continuously every second to show the exact days, hours, minutes, and seconds remaining until midnight January 1, 2027.',
      },
      {
        q: 'What happens when the countdown reaches zero?',
        a: 'At midnight, the clock seamlessly shifts into a vibrant celebration screen with digital fireworks, confetti bursts, and festive 2027 greetings.',
      },
    ],
  },
  {
    path: '/new-year-resolution-wheel',
    title: 'New Year Resolution Wheel 2027: Goals Picker | RandomPickFlow',
    description:
      'Spin the 2027 New Year resolution wheel for fitness, career, finance, and wellness goals. Customize slices or let chance pick your 2027 focus.',
    heading: 'New Year Resolution Wheel 2027',
    summary:
      'Spin the wheel to discover inspiring 2027 resolutions across fitness, career, finance, and wellness.',
    intro:
      'Make 2027 your most transformative year. Overcome resolution fatigue with our interactive New Year Resolution Wheel. Spin through curated, achievable goals spanning Health & Fitness, Career Growth, Financial Savings, Relationships, Mental Wellness, and New Skills, or customize the wheel with your personal ambitions.',
    workspaceDescription:
      'Spin curated 2027 resolutions across 8 life categories or add custom goals, with sound effects, confetti reveal, and resolution card copy/export.',
    howToSteps: [
      'Choose a goal category (Health & Fitness, Career, Money & Savings, Personal Growth, etc.) or load All Goals.',
      'Review the pre-loaded actionable resolutions or add your own custom goals to the list.',
      'Click Spin or press Spacebar. The wheel calculates an unbiased pick with celebratory sound effects.',
      'Review your winning resolution, click "Lock In Resolution" to create a shareable goal card, or spin again.',
      'Export your 2027 resolution list or save it to your browser for tracking throughout the year.',
    ],
    useCases: [
      { title: 'Breaking Decision Overwhelm', description: 'Find a clear, actionable starting focus for 2027 instead of making an unrealistic list of 20 goals.' },
      { title: 'Fun New Year’s Eve Party Activity', description: 'Pass the wheel around at dinner or parties to let friends discover fun personal challenges.' },
      { title: 'Team & Workplace Motivation', description: 'Spin in January team retrospectives to select professional development team habits.' },
    ],
    highlights: [
      'Over 60 curated, positive, and realistic resolutions divided into 8 life categories',
      'Interactive spinning wheel engine with custom weights, sound effects, and confetti reveal',
      'Full entry customization: edit, delete, or add personal ambitions',
      'Export resolution cards as clean images or copy text for social status and vision boards',
    ],
    relatedSlugs: ['spin-the-wheel', 'yes-or-no-wheel', 'random-name-picker', 'new-year-party-games', 'saved-wheels'],
    faqs: [
      {
        q: 'Can I add my own custom resolutions to the wheel?',
        a: 'Yes. You can edit any existing slice or type your own custom resolutions into the entries list. The wheel updates in real time.',
      },
      {
        q: 'Is the resolution selection fair and random?',
        a: 'Yes. Every spin uses your browser’s cryptographically secure random number generator with equal or weighted probability.',
      },
    ],
  },
  {
    path: '/new-year-photo-maker',
    title: 'New Year Photo Maker 2027: Frames & Editor | RandomPickFlow',
    description:
      'Create Happy New Year 2027 photos online with festive frames and custom text in your browser. Ideal for WhatsApp status and Instagram.',
    heading: 'New Year Photo Maker 2027',
    summary:
      'Add your photo into festive 2027 photo frames for WhatsApp status, Instagram, and wallpaper.',
    intro:
      'Transform your favorite photos into celebration memories for 2027. Choose from premium Happy New Year 2027 frames, upload a picture from your device, adjust position and scale with easy touch controls, add custom greeting text, and download your festive image in seconds. All photo processing happens privately in your browser.',
    workspaceDescription:
      'Frame photos locally in your browser using 2027 overlays in 9:16, 1:1, or 16:9 aspect ratios with pan/zoom controls, custom text, and PNG/JPEG download.',
    howToSteps: [
      'Select your target format: WhatsApp Status / Story (9:16), Square Post (1:1), or Landscape Banner (16:9).',
      'Choose a premium 2027 frame design (Golden Sparkler, Midnight Fireworks, Champagne Bokeh, etc.).',
      'Upload a photo from your device. Use intuitive zoom and pan controls to position your picture perfectly.',
      'Optionally type your name, year, or a custom celebratory message.',
      'Download your high-resolution finished photo as PNG or JPEG, or share directly via Web Share.',
    ],
    useCases: [
      { title: 'WhatsApp Status & Instagram Stories', description: 'Create vertical 9:16 celebration images with golden 2027 frames for social status updates.' },
      { title: 'Profile Pictures & Avatars', description: 'Frame your display photo with elegant 2027 New Year accents for WhatsApp and Discord.' },
      { title: 'Desktop & Phone Wallpapers', description: 'Design inspiring 2027 wallpapers featuring your favorite memories and personal goals.' },
    ],
    highlights: [
      'Strict local-device processing: your uploaded pictures are never transmitted or stored on any server',
      'Multiple aspect ratios: 9:16 Story/Status, 1:1 Square, and 16:9 Landscape',
      'Smooth canvas pan and zoom controls optimized for mobile touchscreens and desktop mice',
      'Curated 2027 golden typography and festive fireworks frame overlays',
    ],
    relatedSlugs: ['new-year-wishes-with-name', 'new-year-countdown', 'christmas-greeting-card-maker', 'random-image-picker'],
    faqs: [
      {
        q: 'Is my photo uploaded to your servers when using the Photo Maker?',
        a: 'No. Photo editing is executed entirely within your browser via the HTML5 Canvas API. Your photos never leave your device.',
      },
      {
        q: 'Which image formats are supported?',
        a: 'You can upload JPEG, PNG, WebP, or camera photos directly from your phone or computer.',
      },
    ],
  },
  {
    path: '/new-year-party-games',
    title: 'New Year Party Games 2027: NYE Trivia & Wheel | RandomPickFlow',
    description:
      'Free New Year’s Eve party games for 2027: NYE trivia, reflection and dares, charades, minute challenges, and interactive party wheel.',
    heading: 'New Year Party Games 2027',
    summary:
      'New Year’s Eve truth or dare, 2026 year-in-review trivia, charades, and party wheel challenges.',
    intro:
      'Elevate your New Year’s Eve 2027 celebration. Whether hosting friends, ringing in the new year with family, or organizing an office send-off, this party suite provides Year-in-Review Trivia, NYE Truth or Dare, Charades prompts, Minute-to-Win-It challenges, and an interactive Party Wheel for party dares, toasts, and music duties.',
    workspaceDescription:
      'Play 5 New Year’s Eve game modes—Year-in-Review Trivia, NYE Truth or Dare, Charades, Challenges, and Party Wheel—with family-friendly mode, turn timer, and sound effects.',
    howToSteps: [
      'Select your party game: NYE Trivia, Truth or Dare, Charades, Challenges, or Party Wheel.',
      'Choose your group style: Family-Friendly or Friends & Party mode.',
      'Tap to draw random cards, start 60-second turn timers, or spin the wheel.',
      'Track party trivia scores or use the team generator to divide guests into competing squads.',
      'Display smoothly on mobile phones or cast to a large living room TV for group engagement.',
    ],
    useCases: [
      { title: 'New Year’s Eve Living Room Parties', description: 'Keep guests laughing and entertained in the hours leading up to the midnight countdown.' },
      { title: 'Office Year-End Celebrations', description: 'Unwind with colleagues through collaborative year-in-review trivia and lighthearted challenges.' },
      { title: 'Family Gathering Entertainment', description: 'Clean, inclusive games that keep kids, parents, and grandparents playing together happily.' },
    ],
    highlights: [
      '5 comprehensive New Year’s Eve game modes built into one responsive web interface',
      'Curated Year-in-Review trivia covering global culture, science, sports, and holiday traditions',
      'NYE Truth or Dare cards featuring reflective questions and lively party dares',
      'Interactive Party Wheel for selecting toasts, music choices, and midnight dance-offs',
    ],
    relatedSlugs: ['new-year-countdown', 'new-year-resolution-wheel', 'christmas-party-games', 'random-team-generator'],
    faqs: [
      {
        q: 'Do guests need an account or app download to play?',
        a: 'No. The party games run directly in any web browser without downloads or sign-ups.',
      },
      {
        q: 'Are the New Year party games safe for family gatherings?',
        a: 'Yes. The Family-Friendly mode filters out mature topics, making every prompt wholesome and enjoyable for all ages.',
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
  const allIndexedRoutes = PUBLIC_ROUTES.filter(
    (r) =>
      !r.noIndex &&
      r.path !== '/privacy-policy' &&
      r.path !== '/terms-of-service' &&
      r.path !== '/cookie-policy' &&
      r.path !== '/contact'
  );

  const navLinks = allIndexedRoutes
    .map(
      (r) =>
        `<li><a href="${escapeHtml(r.path)}" style="color:#475569;text-decoration:none;font-weight:500;">${escapeHtml(
          r.heading
        )}</a></li>`
    )
    .join('');

  // Primary header quick navigation
  const quickHeaderLinks = [
    { label: 'Wheel Spinner', path: '/' },
    { label: 'Wheel of Names', path: '/wheel-of-names-alternative' },
    { label: 'Name Picker', path: '/random-name-picker' },
    { label: 'Team Generator', path: '/random-team-generator' },
    { label: 'Classroom Picker', path: '/classroom-picker' },
    { label: 'Giveaway Picker', path: '/giveaway-picker' },
    { label: 'Seasonal Tools', path: '/seasonal-tools' },
    { label: 'Templates', path: '/templates' },
    { label: 'About', path: '/about' },
  ]
    .map(
      (l) =>
        `<a href="${escapeHtml(l.path)}" style="color:#334155;text-decoration:none;font-weight:500;padding:4px 8px;border-radius:6px;">${escapeHtml(
          l.label
        )}</a>`
    )
    .join(' · ');

  const highlightsHtml =
    Array.isArray(route.highlights) && route.highlights.length > 0
      ? `<section aria-labelledby="capabilities-heading" style="margin-top:28px;"><h2 id="capabilities-heading" style="font-size:20px;font-weight:700;color:#0f172a;">Key Capabilities & Features</h2><ul style="margin-top:10px;padding-left:20px;line-height:1.7;color:#334155;">${route.highlights
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul></section>`
      : '';

  const howToHtml =
    Array.isArray(route.howToSteps) && route.howToSteps.length > 0
      ? `<section aria-labelledby="instructions-heading" style="margin-top:28px;"><h2 id="instructions-heading" style="font-size:20px;font-weight:700;color:#0f172a;">How to use ${escapeHtml(
          route.heading
        )}</h2><ol style="margin-top:10px;padding-left:22px;line-height:1.7;color:#334155;">${route.howToSteps
          .map((step) => `<li>${escapeHtml(step)}</li>`)
          .join('')}</ol></section>`
      : '';

  const useCasesHtml =
    Array.isArray(route.useCases) && route.useCases.length > 0
      ? `<section aria-labelledby="examples-heading" style="margin-top:28px;"><h2 id="examples-heading" style="font-size:20px;font-weight:700;color:#0f172a;">Practical Examples & Use Cases</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:12px;">${route.useCases
          .map(
            (uc) =>
              `<article style="border:1px solid #e2e8f0;border-radius:10px;padding:14px;background:#ffffff;"><h3 style="font-size:15px;font-weight:600;color:#0f172a;margin:0 0 6px;">${escapeHtml(
                uc.title
              )}</h3><p style="font-size:13px;color:#64748b;line-height:1.5;margin:0;">${escapeHtml(
                uc.description
              )}</p></article>`
          )
          .join('')}</div></section>`
      : '';

  let comparisonHtml = '';
  if (Array.isArray(route.comparisonTable) && route.comparisonTable.length > 0) {
    const rows = route.comparisonTable
      .map(
        (row) =>
          `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:10px;font-weight:600;color:#0f172a;">${escapeHtml(
            row.feature
          )}</td><td style="padding:10px;color:#7c3aed;background:#f5f3ff;font-weight:500;">✓ ${escapeHtml(
            row.rpf
          )}</td><td style="padding:10px;color:#64748b;">${escapeHtml(row.won)}</td><td style="padding:10px;color:#64748b;">${escapeHtml(
            row.pw
          )}</td></tr>`
      )
      .join('');
    comparisonHtml = `<section aria-labelledby="comparison-heading" style="margin-top:32px;"><h2 id="comparison-heading" style="font-size:20px;font-weight:700;color:#0f172a;">RandomPickFlow vs. Wheel of Names vs. Picker Wheel</h2><p style="font-size:14px;color:#64748b;margin:4px 0 12px;">Objective side-by-side feature comparison:</p><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;border:1px solid #e2e8f0;"><thead style="background:#f8fafc;border-bottom:2px solid #e2e8f0;"><tr><th style="padding:10px;">Feature</th><th style="padding:10px;color:#7c3aed;">RandomPickFlow</th><th style="padding:10px;">Wheel of Names</th><th style="padding:10px;">Picker Wheel</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }

  // Related tools contextual links
  let relatedToolsHtml = '';
  if (Array.isArray(route.relatedSlugs) && route.relatedSlugs.length > 0) {
    const relatedList = route.relatedSlugs
      .map((slug) => {
        if (slug === 'wheel-of-names-alternative') {
          return {
            name: 'Wheel of Names Alternative',
            path: '/wheel-of-names-alternative',
            tagline: 'Objective comparison and 30-second migration guide.',
          };
        }
        const found = PUBLIC_ROUTES.find((r) => r.path === `/${slug}` || (slug === 'spin-the-wheel' && r.path === '/'));
        if (found) {
          return {
            name: found.heading,
            path: found.path,
            tagline: found.summary,
          };
        }
        return null;
      })
      .filter(Boolean);

    if (relatedList.length > 0) {
      relatedToolsHtml = `<section aria-labelledby="related-tools-heading" style="margin-top:32px;"><h2 id="related-tools-heading" style="font-size:20px;font-weight:700;color:#0f172a;">Related Random Picker Tools</h2><p style="font-size:14px;color:#64748b;margin:4px 0 12px;">Explore related tools designed for specific decision-making and group activities:</p><ul style="list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">${relatedList
        .map(
          (rt) =>
            `<li style="border:1px solid #e2e8f0;border-radius:8px;padding:12px;background:#ffffff;"><a href="${escapeHtml(
              rt.path
            )}" style="color:#7c3aed;text-decoration:none;font-weight:600;">${escapeHtml(
              rt.name
            )}</a><p style="font-size:13px;color:#64748b;margin:4px 0 0;line-height:1.4;">${escapeHtml(
              rt.tagline
            )}</p></li>`
        )
        .join('')}</ul></section>`;
    }
  }

  const faqHtml =
    Array.isArray(route.faqs) && route.faqs.length > 0
      ? `<section aria-labelledby="faq-heading" style="margin-top:32px;"><h2 id="faq-heading" style="font-size:20px;font-weight:700;color:#0f172a;">Frequently Asked Questions</h2><dl style="margin-top:12px;">${route.faqs
          .map(
            (f) =>
              `<dt style="font-weight:600;color:#0f172a;margin-top:14px;">${escapeHtml(
                f.q
              )}</dt><dd style="margin:4px 0 0 0;color:#475569;line-height:1.6;">${escapeHtml(
                f.a || f.answer || ''
              )}</dd>`
          )
          .join('')}</dl></section>`
      : '';

  const workspaceHtml = route.workspaceDescription
    ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin:20px 0;text-align:center;">` +
      `<p style="font-weight:600;color:#0f172a;margin:0;">${escapeHtml(route.workspaceTitle || `Interactive ${route.heading} Workspace`)}</p>` +
      `<p style="font-size:13px;color:#64748b;margin:6px 0 0;">${escapeHtml(route.workspaceDescription)}</p>` +
      `</div>`
    : '';

  const bodyHtml = route.bodyHtml || '';

  return (
    `<div id="root">` +
    `<div style="max-width:960px;margin:0 auto;padding:24px 16px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#0f172a;line-height:1.5;">` +
    `<header style="border-bottom:1px solid #e2e8f0;padding-bottom:14px;margin-bottom:24px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">` +
    `<a href="/" style="color:#7c3aed;text-decoration:none;font-size:18px;font-weight:800;">RandomPickFlow</a>` +
    `<nav aria-label="Primary site navigation" style="font-size:13px;display:flex;flex-wrap:wrap;gap:8px;">${quickHeaderLinks}</nav>` +
    `</header>` +
    `<main>` +
    `<article>` +
    `<h1 style="font-size:28px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;margin:0 0 10px 0;">${escapeHtml(
      route.heading
    )}</h1>` +
    `<p style="font-size:16px;color:#475569;line-height:1.6;margin:0 0 20px 0;">${escapeHtml(
      route.intro || route.summary
    )}</p>` +
    workspaceHtml +
    bodyHtml +
    howToHtml +
    comparisonHtml +
    useCasesHtml +
    highlightsHtml +
    relatedToolsHtml +
    faqHtml +
    `</article>` +
    `<nav aria-label="All RandomPickFlow Tools" style="margin-top:40px;padding-top:24px;border-top:1px solid #e2e8f0;">` +
    `<h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px 0;">Explore all 14 Random Picker Tools</h2>` +
    `<ul style="list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;">${navLinks}</ul>` +
    `</nav>` +
    `</main>` +
    `<footer style="margin-top:40px;padding-top:20px;border-top:1px solid #e2e8f0;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:13px;color:#64748b;">` +
    `<p style="margin:0;">© 2026 RandomPickFlow. Fast, fair random picker tools.</p>` +
    `<nav aria-label="Footer platform and legal links" style="display:flex;gap:12px;">` +
    `<a href="/privacy-policy" style="color:#64748b;text-decoration:none;">Privacy</a> · ` +
    `<a href="/terms-of-service" style="color:#64748b;text-decoration:none;">Terms</a> · ` +
    `<a href="/about" style="color:#64748b;text-decoration:none;">About</a> · ` +
    `<a href="/contact" style="color:#64748b;text-decoration:none;">Contact</a>` +
    `</nav>` +
    `</footer>` +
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

  if (route.path === '/') {
    graph.push(
      {
        '@type': 'WebSite',
        name: 'RandomPickFlow',
        url: `${SITE_URL}/`,
        description:
          'Free privacy-first suite of random picker tools, wheel spinner, team generator, classroom selector, and seasonal holiday utilities.',
      },
      {
        '@type': 'Organization',
        name: 'RandomPickFlow',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/favicon.png`,
        email: 'hello@randompickflow.online',
      }
    );
  }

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

function getSitemapMeta(routePath) {
  if (routePath === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (['/pickflow', '/seasonal-tools', '/christmas-2026', '/secret-santa-generator', '/happy-new-year-2027'].includes(routePath)) {
    return { changefreq: 'weekly', priority: '0.95' };
  }
  if (
    [
      '/random-name-picker', '/random-team-generator', '/random-number-generator',
      '/yes-or-no-wheel', '/giveaway-picker', '/classroom-picker',
      '/christmas-wishes-generator', '/christmas-greeting-card-maker', '/christmas-countdown',
      '/new-year-wishes-generator', '/new-year-wishes-with-name', '/new-year-countdown', '/new-year-resolution-wheel',
    ].includes(routePath)
  ) {
    return { changefreq: 'weekly', priority: '0.9' };
  }
  if (
    [
      '/random-image-picker', '/coin-flip', '/dice-roller', '/templates', '/wheel-of-names-alternative',
      '/christmas-gift-picker', '/christmas-party-games', '/new-year-photo-maker', '/new-year-party-games',
    ].includes(routePath)
  ) {
    return { changefreq: 'weekly', priority: '0.85' };
  }
  if (['/random-letter-generator', '/random-color-picker', '/random-date-generator'].includes(routePath)) {
    return { changefreq: 'weekly', priority: '0.8' };
  }
  if (routePath === '/about') return { changefreq: 'monthly', priority: '0.5' };
  if (routePath === '/contact') return { changefreq: 'monthly', priority: '0.4' };
  return { changefreq: 'monthly', priority: '0.3' };
}

function computeRouteContentHash(route) {
  const payload = JSON.stringify({
    path: route.path,
    title: route.title,
    description: route.description,
    heading: route.heading,
    summary: route.summary,
    intro: route.intro || '',
    workspaceDescription: route.workspaceDescription || '',
    howToSteps: route.howToSteps || [],
    useCases: route.useCases || [],
    highlights: route.highlights || [],
    faqs: route.faqs || [],
    bodyHtml: route.bodyHtml || '',
    comparisonTable: route.comparisonTable || [],
    relatedSlugs: route.relatedSlugs || [],
  });
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0, 16);
}

function syncSitemapWithManifest(routes) {
  const today = new Date().toISOString().slice(0, 10);
  let prevManifest = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      prevManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {
      prevManifest = {};
    }
  }

  const nextManifest = {};
  const indexedRoutes = routes.filter((r) => !r.noIndex && !r.is404);
  const urlLines = indexedRoutes.map((route) => {
    const loc = `${SITE_URL}${route.path === '/' ? '/' : route.path}`;
    const hash = computeRouteContentHash(route);
    const prev = prevManifest[loc];
    const lastmod = prev && prev.hash === hash && prev.lastmod ? prev.lastmod : today;
    nextManifest[loc] = { hash, lastmod };
    const { changefreq, priority } = getSitemapMeta(route.path);
    return `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
  });

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlLines.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[prerender] Synced sitemap.xml (${indexedRoutes.length} URLs with content-hash lastmod)`);
}

const EMBED_ROUTES = [
  { slug: 'spin-the-wheel', name: 'Spin the Wheel' },
  { slug: 'random-name-picker', name: 'Random Name Picker' },
  { slug: 'random-number-generator', name: 'Random Number Generator' },
  { slug: 'yes-or-no-wheel', name: 'Yes or No Wheel' },
  { slug: 'coin-flip', name: 'Coin Flip' },
  { slug: 'dice-roller', name: 'Dice Roller' },
].map((item) => ({
  path: `/embed/${item.slug}`,
  title: `${item.name} Embed | RandomPickFlow`,
  description: `Lightweight embeddable ${item.name} powered by RandomPickFlow.`,
  heading: item.name,
  summary: `Embeddable ${item.name} tool.`,
  noIndex: true,
}));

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

  for (const embedRoute of EMBED_ROUTES) {
    const html = renderHtml(template, embedRoute);
    const routeDir = path.join(DIST_DIR, embedRoute.path.replace(/^\/+/, ''));
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
    generatedCount++;
  }

  // Sync public/sitemap.xml + dist/sitemap.xml with content-hash lastmod tracking
  syncSitemapWithManifest(PUBLIC_ROUTES);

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
