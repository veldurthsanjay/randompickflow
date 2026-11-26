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
 * - Real visible semantic HTML inside #root with full instructions, examples, capabilities,
 *   related-tool links, FAQs, and crawlable navigation (cleanly replaced when React mounts)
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
    intro:
      'RandomPickFlow is a free spin the wheel online tool, wheel spinner, and random choice picker. Create a custom wheel spinner or online spinning wheel with weighted odds, sound effects, 6 reveal styles, and smart spreadsheet import. Whether you need a spinning wheel for games or a spin wheel for quick decisions, get fair results in seconds.',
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
    relatedSlugs: ['wheel-of-names-alternative', 'random-name-picker', 'giveaway-picker', 'yes-or-no-wheel', 'pickflow'],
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
    intro:
      'Need to pick a random name fairly? Our free random name picker and random name generator handles rosters of any size. Use this random picker to draw single or multiple winners, spin a name picker wheel, eliminate drawn names automatically, or switch between Name Shuffle and Spotlight reveals.',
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
    title: 'Random Team Generator: Free Group Generator & Team Randomizer | RandomPickFlow',
    description:
      'Free random team generator and random group generator. Split rosters with this team generator, team randomizer, and random team picker into balanced squads.',
    heading: 'Random Team Generator',
    summary:
      'Free random team generator, group generator, and team randomizer with captains, skill balancing, and pairing rules.',
    intro:
      'Form balanced squads in seconds with our free random team generator and random group generator. Whether you need a team generator, team randomizer, random team picker, or team picker wheel mode, split any roster by team count or group size, pick team captains, balance by skill or role, and apply keep-together or keep-apart rules.',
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
    title: 'Random Number Generator: Online Number Picker (1 to 100) | RandomPickFlow',
    description:
      'Free random number generator and random number picker. Generate random numbers 1 to 100 or custom ranges with no duplicates, decimals, sorting, and CSV export.',
    heading: 'Random Number Generator',
    summary:
      'Fair random number picker with custom ranges, random number 1 to 100 preset, and no-repeat draws.',
    intro:
      'Generate fair random numbers across any range with our free random number generator and number picker. Use quick presets like random number 1 to 100, generate unique numbers with no duplicates, support decimals, and sort results instantly.',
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
      'Spin our free Yes or No wheel for instant answers. Fair 50/50 yes or no picker and random decision maker with an optional Maybe slice and live tally.',
    heading: 'Yes or No Wheel',
    summary:
      'Instant yes or no picker and random decision maker with equal 50/50 odds or optional Maybe slice.',
    intro:
      'Overcome indecision with our free Yes or No wheel. This instant yes or no picker and random decision maker provides exact 50/50 odds, an optional balanced Maybe slice, sound effects, and a live session score counter.',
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
    title: 'Giveaway Picker: Fair Random Winner Picker & Raffle Draw | RandomPickFlow',
    description:
      'Free giveaway picker, random winner picker, and raffle winner picker. Run an online lucky draw or raffle with primary winners, backups, and verified draw receipts.',
    heading: 'Giveaway Winner Picker',
    summary:
      'Fair giveaway picker, random winner picker, and raffle winner picker with backup winners and verified draw receipts.',
    intro:
      'Run transparent, verified contests with our free giveaway picker and random winner picker. Ideal for social media raffles, community events, and online lucky draws, our random winner generator selects primary winners plus reserve alternates and generates timestamped draw receipts.',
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
    title: 'Random Image Picker: Image Picker Wheel & Photo Selector | RandomPickFlow',
    description:
      'Free random image picker and image picker wheel. Upload your own photos or use starter image cards to choose random pictures with smooth spotlight reveal.',
    heading: 'Random Image Picker',
    summary:
      'Image picker wheel and visual photo selector with custom uploads, labels, and spotlight reveal.',
    intro:
      'Pick photos and picture cards with our free random image picker. Upload your own image gallery or choose from starter food, travel, and character cards with visual spotlight animation and elimination mode.',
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
    title: 'Random Student Picker: Classroom Name Picker & Student Selector | RandomPickFlow',
    description:
      'Free random student picker and classroom name picker for teachers. Use this random student selector and student name picker to track fairness, rosters, and quiz prompts.',
    heading: 'Random Student Picker',
    summary:
      'Teacher-ready random student picker, student name picker, and classroom name picker with participation fairness tracking.',
    intro:
      'Built specifically for educators, our classroom random picker and random student selector ensures equitable participation. Manage multiple class rosters, track calling history with Fairness Mode, temporarily mark absent students, and pair picks with discussion prompts.',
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
    title: 'Coin Flip Online: Flip a Coin with 3D Heads or Tails | RandomPickFlow',
    description:
      'Instant coin flip online tool. Flip a coin with realistic 3D animation, toss 1 to 10 coins simultaneously, customize labels, and track Heads vs Tails percentages.',
    heading: 'Coin Flip Online',
    summary:
      'Flip a coin online with realistic 3D animation, custom labels, and 1 to 10 coin toss counts.',
    intro:
      'Make quick decisions with our free coin flip online tool. Flip a coin with realistic 3D motion and sound, toss up to 10 coins at once, customize Heads and Tails labels, and track live session statistics.',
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
    title: 'Dice Roller Online: Roll a Dice Online (D6 & RPG Dice) | RandomPickFlow',
    description:
      'Free 3D dice roller online. Roll a dice online with D4, D6, D8, D10, D12, D20, and D100 dice, roll up to 20 dice at once, add modifiers, and see instant totals.',
    heading: 'Dice Roller Online',
    summary:
      'Roll a dice online with 3D virtual D4, D6, D8, D10, D12, D20, and D100 dice and modifier totals.',
    intro:
      'Roll a dice online with our full-featured 3D dice roller online. Roll classic 6-sided dice for board games or polyhedral RPG dice (D4, D6, D8, D10, D12, D20, D100) for tabletop campaigns, complete with quantity controls and modifiers.',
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
    title: 'Random Letter Generator: Free A to Z Letter Picker | RandomPickFlow',
    description:
      'Free random letter generator and random letter picker from A to Z. Filter vowels or consonants, exclude letters, prevent repeats, and draw multiple letters.',
    heading: 'Random Letter Generator',
    summary:
      'Random letter picker from A to Z with vowel, consonant, and no-repeat round filters.',
    intro:
      'Generate fair random letters from the English alphabet with our free random letter generator. Choose from full A–Z, vowels only, or consonants only, exclude specific letters, draw multiple letters at once, and prevent repeats across rounds.',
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
    title: 'Random Color Generator: Hex, RGB & Palette Picker | RandomPickFlow',
    description:
      'Free random color generator. Generate random colors with HEX, RGB, HSL values, color name matching, contrast ratios, and copy-ready CSS palettes.',
    heading: 'Random Color Generator',
    summary:
      'Generate random colors and harmonious palettes with HEX, RGB, HSL values, and CSS copy.',
    intro:
      'Discover fresh color inspiration with our free random color generator. Generate single shades or harmonious 5-color palettes across monochromatic, analogous, complementary, triadic, and vibrant modes, complete with instant HEX and RGB copying.',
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
    title: 'Random Date Generator: Date Range & Birthday Picker | RandomPickFlow',
    description:
      'Free random date generator. Pick random dates between two dates, generate weekdays or weekends only, format in ISO or US style, and export date batches.',
    heading: 'Random Date Generator',
    summary:
      'Pick random dates across custom date ranges with weekday, weekend, and format filters.',
    intro:
      'Pick fair random dates across any calendar window with our free random date generator. Filter by weekdays or weekends, pick past or future dates, generate multiple dates at once, and export formatted date logs.',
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
    title: 'Wheel Templates: 12 Ready-to-Spin Picker Wheel Presets | RandomPickFlow',
    description:
      'Browse 12 ready-to-spin wheel templates and random choice picker presets for classrooms, giveaways, dinner decisions, games, and team icebreakers.',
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
    highlights: [
      '14 specialized random decision tools built from the ground up',
      'Client-side execution ensuring your lists never touch remote servers',
      'Support for 7 document formats including PDF, Excel, and photos via OCR',
      'Zero account requirements, subscriptions, or paywalls',
    ],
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
    `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin:20px 0;text-align:center;">` +
    `<p style="font-weight:600;color:#0f172a;margin:0;">Interactive ${escapeHtml(route.heading)} Workspace</p>` +
    `<p style="font-size:13px;color:#64748b;margin:6px 0 0;">Generates unbiased random results instantly with sound effects, multi-format import, and export options.</p>` +
    `</div>` +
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
