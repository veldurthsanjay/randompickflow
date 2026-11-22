import { ToolMeta } from '../types';

export const TOOLS: ToolMeta[] = [
  {
    id: 'spin-the-wheel',
    slug: 'spin-the-wheel',
    path: '/',
    name: 'Spin the Wheel',
    shortName: 'Spin Wheel',
    category: 'Wheel',
    tagline: 'Interactive fair decision wheel with instant customization and themes.',
    seoTitle: 'RandomPickFlow | Free Spin the Wheel & Random Picker',
    seoDescription:
      'Spin a free customizable wheel online with fair random results, optional weights, smart file import, and full-screen presentation mode.',
    intro:
      'RandomPickFlow combines genuinely random picks with smooth wheel motion, custom themes, easy file imports, and reusable saved wheels.',
    howToSteps: [
      'Type or paste entries into the list editor, or use Smart Import to pull names from CSV, Excel, Word, PDF, or images.',
      'Optionally adjust weights, pick multiple winners, or switch reveal styles like Slot Machine, Mystery Box, or Card Flip.',
      'Press Spin or hit Spacebar. The winner is chosen fairly and the wheel lands smoothly on the winning slice.',
      'Remove the winner for the next round, copy or download the winner card, or save your wheel for reuse.',
    ],
    useCases: [
      {
        title: 'Live Giveaways & Raffles',
        description: 'Run clear, trustworthy draws on livestreams with full-screen presentation mode and saved winner history.',
      },
      {
        title: 'Classroom Participation',
        description: 'Select students fairly without repeats and keep everyone engaged during quizzes and reviews.',
      },
      {
        title: 'Everyday Decisions',
        description: 'Settle team standup order, dinner choices, movie nights, or weekend plans in seconds.',
      },
      {
        title: 'Workshop & Event Icebreakers',
        description: 'Assign prompts, prizes, or lightning-talk topics across large groups effortlessly.',
      },
    ],
    faqs: [
      {
        question: 'Is the RandomPickFlow spinning wheel genuinely random?',
        answer:
          'Yes. Every spin uses your browser’s secure random number generator so every slice gets a fair, unbiased chance. The winner is picked fairly before the wheel slows down smoothly to land directly on that slice.',
      },
      {
        question: 'Can I import participants from Excel, CSV, or PDF files?',
        answer:
          'Yes. Open Smart Import inside the entries panel to load Excel, CSV, TXT, Word, PDF, public Google Sheets links, or photos of printed lists.',
      },
      {
        question: 'How do weighted entries work?',
        answer:
          'When weighted mode is enabled, each entry’s chance of winning and slice size match its weight value. RandomPickFlow clearly shows a notice whenever weighted odds are active.',
      },
      {
        question: 'Do I need an account to save my wheels?',
        answer:
          'No. You can save, reuse, and export wheels right away without creating an account.',
      },
    ],
    relatedSlugs: ['random-name-picker', 'giveaway-picker', 'yes-or-no-wheel', 'pickflow'],
  },
  {
    id: 'random-name-picker',
    slug: 'random-name-picker',
    path: '/random-name-picker',
    name: 'Random Name Picker',
    shortName: 'Name Picker',
    category: 'Names & Teams',
    tagline: 'Pick one or multiple names fairly with shuffle, spotlight, or wheel reveals.',
    seoTitle: 'Random Name Picker: Pick Fair Winners Instantly | RandomPickFlow',
    seoDescription:
      'Free online random name picker with multi-winner draws, no-repeat elimination, smart CSV and Excel import, and Spotlight or Name Shuffle reveals.',
    intro:
      'Built for quick, fair name draws from small lists or rosters of thousands. Pick one or multiple winners, remove picked names automatically, and export the draw log.',
    howToSteps: [
      'Paste one name per line, enter comma-separated names, or import a spreadsheet via Smart Import.',
      'Choose how many names to draw at once and whether picked names should be removed for the next round.',
      'Select your preferred reveal style, including Name Shuffle, Spotlight, Card Flip, or Classic Wheel, and start the draw.',
    ],
    useCases: [
      { title: 'Standup Facilitator', description: 'Pick who leads daily standups or sprint demos without bias.' },
      { title: 'Prize Draws', description: 'Select multiple winners and backups from an attendee list in one click.' },
      { title: 'Secret Gift Exchanges', description: 'Draw names cleanly with automatic removal turned on.' },
    ],
    faqs: [
      {
        question: 'How many names can the Random Name Picker handle?',
        answer:
          'You can paste or import thousands of names and draw winners in a split second. Smart Import also cleans up blank lines and duplicate entries automatically.',
      },
      {
        question: 'Can I pick multiple winners without duplicates?',
        answer:
          'Yes. Set the winner count above 1 and keep duplicate winners turned off in Draw Rules so every selected name is unique.',
      },
    ],
    relatedSlugs: ['spin-the-wheel', 'classroom-picker', 'giveaway-picker', 'random-team-generator'],
  },
  {
    id: 'random-team-generator',
    slug: 'random-team-generator',
    path: '/random-team-generator',
    name: 'Random Team Generator',
    shortName: 'Team Generator',
    category: 'Names & Teams',
    tagline: 'Split any group into balanced teams with captains and pairing rules.',
    seoTitle: 'Random Team Generator: Balanced Groups & Captains | RandomPickFlow',
    seoDescription:
      'Divide people into balanced random teams or pairs. Assign captains, balance by skill or role, keep selected people together or apart, and export results.',
    intro:
      'Create fair teams in seconds. Split groups by number of teams, people per team, or random pairs, with optional skill balancing and keep-together or keep-apart rules.',
    howToSteps: [
      'Enter names (optionally add a skill or role after a comma or vertical bar, such as "Alex | Senior").',
      'Choose the number of teams, target group size, or random pairs, and turn on automatic captain picks if needed.',
      'Add optional Keep Together or Keep Apart rules. If two rules conflict, you will see a clear warning.',
      'Generate balanced teams, reshuffle anytime, copy a single team, or export all teams to CSV or PDF.',
    ],
    useCases: [
      { title: 'Hackathons & Workshops', description: 'Spread engineers, designers, and organizers evenly across project teams.' },
      { title: 'Sports & Rec Leagues', description: 'Form balanced pickup squads and assign team captains automatically.' },
      { title: 'Classroom Group Work', description: 'Pair students while separating certain pairs or balancing reading levels.' },
    ],
    faqs: [
      {
        question: 'How does skill or role balancing work?',
        answer:
          'People who share the same label (such as skill level or department) are shuffled randomly and spread evenly across teams so every group gets a balanced mix.',
      },
      {
        question: 'What happens if my rules conflict with each other?',
        answer:
          'The generator checks every keep-together and keep-apart rule and shows a clear notice if a combination cannot fit within your chosen number of teams.',
      },
    ],
    relatedSlugs: ['classroom-picker', 'random-name-picker', 'pickflow', 'spin-the-wheel'],
  },
  {
    id: 'random-number-generator',
    slug: 'random-number-generator',
    path: '/random-number-generator',
    name: 'Random Number Generator',
    shortName: 'Number Picker',
    category: 'Numbers & Games',
    tagline: 'Fair random whole number and decimal generator with quick range presets.',
    seoTitle: 'Random Number Generator: Free Custom Range Picker | RandomPickFlow',
    seoDescription:
      'Generate fair random whole numbers and decimals online. Supports custom min and max ranges, no-repeat draws, sorting, and CSV export.',
    intro:
      'Generate a single number or a full batch across any custom range, with no-repeat options, decimal places, sorting, and draw history.',
    howToSteps: [
      'Set your Minimum and Maximum values, or pick a quick preset like 1 to 100 or Lottery 6/49.',
      'Choose how many numbers to generate, whether repeats are allowed, and how to sort the results.',
      'Click Generate Numbers to get fair random results and copy or download your list.',
    ],
    useCases: [
      { title: 'Raffle Ticket Draws', description: 'Draw winning ticket numbers from any numbered range without duplicates.' },
      { title: 'Fair Sampling', description: 'Pick random row numbers or survey participants cleanly.' },
      { title: 'Board Games & Trivia', description: 'Generate quick random numbers whenever physical spinners or counters are missing.' },
    ],
    faqs: [
      {
        question: 'Does every number in my range have an equal chance?',
        answer:
          'Yes. Every whole number or decimal step within your chosen range has the exact same probability of being picked.',
      },
      {
        question: 'Can I generate unique numbers with no repeats?',
        answer:
          'Yes. Check "Unique numbers only" and RandomPickFlow ensures every drawn number in the batch is different, including decimal numbers.',
      },
    ],
    relatedSlugs: ['dice-roller', 'coin-flip', 'random-date-generator', 'giveaway-picker'],
  },
  {
    id: 'yes-or-no-wheel',
    slug: 'yes-or-no-wheel',
    path: '/yes-or-no-wheel',
    name: 'Yes or No Wheel',
    shortName: 'Yes or No',
    category: 'Wheel',
    tagline: 'Instant 50/50 Yes or No decision wheel with optional Maybe slice.',
    seoTitle: 'Yes or No Wheel: Instant Fair Decision Spinner | RandomPickFlow',
    seoDescription:
      'Need a quick answer? Spin our free Yes or No Wheel with equal 50/50 odds, optional Maybe mode, sound effects, and a live result tally.',
    intro:
      'Cut through decision fatigue right away. Switch between classic Yes/No slices or add a balanced Maybe option while tracking your session tally.',
    howToSteps: [
      'Choose 2, 4, 6, or 8 alternating slices, or switch to Yes / No / Maybe mode.',
      'Click Spin or press Spacebar for an instant, fair decision.',
      'Check your Yes vs. No session count and reset anytime.',
    ],
    useCases: [
      { title: 'Quick Personal Decisions', description: 'Decide whether to order takeout, take a break, or start a new book.' },
      { title: 'Party & Stream Challenges', description: 'Let the wheel answer chat questions live on screen.' },
    ],
    faqs: [
      {
        question: 'Does changing the number of alternating slices change the odds?',
        answer:
          'No. Whether you choose 2, 4, 6, or 8 alternating Yes/No slices, the odds stay an exact 50% Yes and 50% No.',
      },
    ],
    relatedSlugs: ['coin-flip', 'spin-the-wheel', 'dice-roller', 'random-color-picker'],
  },
  {
    id: 'giveaway-picker',
    slug: 'giveaway-picker',
    path: '/giveaway-picker',
    name: 'Giveaway Winner Picker',
    shortName: 'Giveaway Picker',
    category: 'Events' as unknown as ToolMeta['category'], // normalized below
    tagline: 'Fair raffle and giveaway picker with backup winners and draw receipts.',
    seoTitle: 'Giveaway Winner Picker: Free Raffle & Contest Draws | RandomPickFlow',
    seoDescription:
      'Pick fair giveaway and contest winners with multiple winner slots, reserve backups, bonus ticket weights, duplicate removal, and downloadable draw receipts.',
    intro:
      'Run trustworthy giveaways for social media, livestreams, and community events. Draw primary winners plus backup alternates and save a timestamped draw receipt.',
    howToSteps: [
      'Paste entrants or import directly from CSV, Excel, or a public spreadsheet.',
      'Remove duplicate entries with one click and set how many primary and backup winners you need.',
      'Run the draw to reveal winners and create a timestamped draw reference code.',
      'Download a clean Winner Card PNG or a PDF or CSV receipt for your records.',
    ],
    useCases: [
      { title: 'Creator Giveaways', description: 'Select YouTube, Twitch, or newsletter winners transparently on stream.' },
      { title: 'Event Raffles', description: 'Support multi-ticket bonus entries with clear weighted-odds labels.' },
    ],
    faqs: [
      {
        question: 'What is included in the downloadable giveaway receipt?',
        answer:
          'Each receipt records the exact draw date and time, total eligible entries, whether bonus weights were used, the winning entrants, reserve alternates, and a unique draw reference code.',
      },
    ],
    relatedSlugs: ['spin-the-wheel', 'random-name-picker', 'pickflow', 'random-number-generator'],
  },
  {
    id: 'random-image-picker',
    slug: 'random-image-picker',
    path: '/random-image-picker',
    name: 'Random Image Picker',
    shortName: 'Image Picker',
    category: 'Wheel',
    tagline: 'Pick randomly from your own photos, visual cards, menus, or prize images.',
    seoTitle: 'Random Image Picker: Pick Photos Online Free | RandomPickFlow',
    seoDescription:
      'Upload your own photos or use starter visual cards to pick a random image fairly.',
    intro:
      'Great for visual decisions like meals, outfits, art prompts, or prize items. Upload multiple images or start with the built-in gallery.',
    howToSteps: [
      'Try the built-in starter gallery or add your own PNG, JPG, or WebP photos.',
      'Rename labels or remove images you do not want in the draw.',
      'Click Pick Random Image to animate through the gallery and spotlight the winner.',
    ],
    useCases: [
      { title: 'Visual Meal Picker', description: 'Pick dinner from appetizing photos instead of plain text.' },
      { title: 'Design & Art Prompts', description: 'Select reference photos or moodboard cards randomly.' },
      { title: 'Classroom Flashcards', description: 'Draw visual vocabulary cards or science diagrams for students.' },
    ],
    faqs: [
      {
        question: 'What image formats are supported?',
        answer:
          'You can add PNG, JPG, and WebP photos in bulk, rename each card label, and optionally remove picked images automatically between rounds.',
      },
    ],
    relatedSlugs: ['spin-the-wheel', 'random-color-picker', 'yes-or-no-wheel', 'classroom-picker'],
  },
  {
    id: 'classroom-picker',
    slug: 'classroom-picker',
    path: '/classroom-picker',
    name: 'Classroom Random Picker',
    shortName: 'Classroom Mode',
    category: 'Education',
    tagline: 'Teacher-ready student picker with Fairness Tracker, rosters, and question pairing.',
    seoTitle: 'Classroom Random Picker: Student Fairness Tracker | RandomPickFlow',
    seoDescription:
      'Free classroom student picker for teachers. Manage multiple class rosters, track participation, turn on Fairness Mode, assign questions, and present full-screen.',
    intro:
      'Designed for real classrooms. Manage multiple class rosters, keep participation balanced, and project clearly on a board or screen.',
    howToSteps: [
      'Create, manage and switch between class rosters.',
      'Choose Equal-Probability Random or Fairness Tracker (which favors students called fewer times).',
      'Optionally add a Question Bank to pair each chosen student with a random prompt.',
      'Open Classroom Presentation Mode for a clean, distraction-free display.',
    ],
    useCases: [
      { title: 'Equitable Cold-Calling', description: 'Help quiet and outspoken students get balanced participation all term.' },
      { title: 'Quiz & Oral Review', description: 'Pair a randomly picked student with a random question in one click.' },
      { title: 'Instant Lab Groups', description: 'Split present students into quick partner pairs or lab groups.' },
    ],
    faqs: [
      {
        question: 'How is Fairness Tracker different from Equal-Probability Random?',
        answer:
          'Equal-Probability gives every present student the same chance on every pick. Fairness Tracker focuses on students who have been called the fewest times so everyone gets a fair turn across lessons.',
      },
      {
        question: 'Can I manage multiple class periods?',
        answer:
          'Yes. You can create separate rosters for each class period, mark absent students, and switch between classes in one click.',
      },
    ],
    relatedSlugs: ['random-team-generator', 'random-name-picker', 'spin-the-wheel', 'pickflow'],
  },
  {
    id: 'coin-flip',
    slug: 'coin-flip',
    path: '/coin-flip',
    name: 'Coin Flip',
    shortName: 'Coin Flip',
    category: 'Numbers & Games',
    tagline: 'Fair 50/50 virtual coin toss with single and multi-coin modes.',
    seoTitle: 'Flip a Coin Online: Fair Virtual Coin Toss | RandomPickFlow',
    seoDescription:
      'Flip 1 to 10 virtual coins online with smooth motion, custom Heads and Tails labels, fair 50/50 odds, and live flip tracking.',
    intro:
      'Settle a quick choice right away with a crisp animated coin flip. Flip a single coin or toss up to 10 coins at once with live Heads and Tails stats.',
    howToSteps: [
      'Choose how many coins to flip at once (1 to 10) and optionally customize the Heads and Tails labels.',
      'Click Flip Coin or press Spacebar to toss.',
      'View your running Heads and Tails count and flip log below.',
    ],
    useCases: [
      { title: 'Tiebreakers', description: 'Decide first turn in sports, games, or friendly debates.' },
      { title: 'Probability Lessons', description: 'Show real probability trends by flipping 10 coins repeatedly.' },
    ],
    faqs: [
      {
        question: 'Is the virtual coin truly 50/50?',
        answer: 'Yes. Every coin toss has an exact 50% chance of landing on Heads and a 50% chance of landing on Tails.',
      },
    ],
    relatedSlugs: ['yes-or-no-wheel', 'dice-roller', 'random-number-generator', 'spin-the-wheel'],
  },
  {
    id: 'dice-roller',
    slug: 'dice-roller',
    path: '/dice-roller',
    name: 'Dice Roller',
    shortName: 'Dice Roller',
    category: 'Numbers & Games',
    tagline: 'Roll D4, D6, D8, D10, D12, D20, and D100 3D dice with modifiers.',
    seoTitle: 'Online Dice Roller: D6 & RPG Dice | RandomPickFlow',
    seoDescription:
      'Roll fair virtual D4, D6, D8, D10, D12, D20, and D100 dice online. Supports multiple dice, plus or minus modifiers, instant totals, and roll history.',
    intro:
      'From classic board games to tabletop RPG nights, roll up to 20 dice at once with instant totals, custom modifiers, and fair random faces.',
    howToSteps: [
      'Pick a die type (D4 through D100), choose how many dice to roll, and add an optional modifier.',
      'Click Roll or tap the dice tray to animate and calculate the total.',
      'Review individual die results and your session roll log.',
    ],
    useCases: [
      { title: 'Board Game Nights', description: 'Roll clear visual D6 dice when physical dice roll off the table.' },
      { title: 'Tabletop RPGs', description: 'Roll 2d20, 4d6, or d100 checks with automatic modifier totals.' },
    ],
    faqs: [
      {
        question: 'Can I roll different dice types quickly?',
        answer:
          'Yes. Switch between D4, D6, D8, D10, D12, D20, and D100 presets anytime, roll up to 20 dice at once, and add positive or negative modifiers.',
      },
    ],
    relatedSlugs: ['coin-flip', 'random-number-generator', 'random-letter-generator', 'yes-or-no-wheel'],
  },
  {
    id: 'random-letter-generator',
    slug: 'random-letter-generator',
    path: '/random-letter-generator',
    name: 'Random Letter Generator',
    shortName: 'Letter Picker',
    category: 'Numbers & Games',
    tagline: 'Draw random A to Z letters with vowel filters and no-repeat mode.',
    seoTitle: 'Random Letter Generator: A to Z Picker | RandomPickFlow',
    seoDescription:
      'Generate random letters from A to Z with vowel or consonant filters, custom excluded letters, no-repeat rounds, and multi-letter draws.',
    intro:
      'Great for word games, writing prompts, and classroom phonics. Filter by vowels or consonants, skip tricky letters like Q, X, or Z, and prevent repeats.',
    howToSteps: [
      'Choose Full Alphabet, Vowels Only, or Consonants Only, and exclude any letters you want to skip.',
      'Select how many letters to draw at once and turn on No-Repeat mode for multi-round games.',
      'Click Draw Letter to pick fair random letters right away.',
    ],
    useCases: [
      { title: 'Word & Category Games', description: 'Pick fresh starting letters for Scattergories-style rounds without repeating.' },
      { title: 'Early Literacy Practice', description: 'Generate random phonics letters for classroom warmups.' },
    ],
    faqs: [
      {
        question: 'Can I exclude rare letters like Q, X, and Z?',
        answer:
          'Yes. Click any letter in the alphabet grid to exclude or include it before drawing.',
      },
    ],
    relatedSlugs: ['random-number-generator', 'dice-roller', 'classroom-picker', 'random-color-picker'],
  },
  {
    id: 'random-color-picker',
    slug: 'random-color-picker',
    path: '/random-color-picker',
    name: 'Random Color Picker',
    shortName: 'Color Picker',
    category: 'Numbers & Games',
    tagline: 'Generate random colors and palettes with HEX, RGB, HSL, and contrast checks.',
    seoTitle: 'Random Color Picker & Palette Generator | RandomPickFlow',
    seoDescription:
      'Generate random colors and 5-swatch palettes with one-click HEX, RGB, and HSL copy, swatch locking, text contrast checks, and CSS export.',
    intro:
      'Spark creative direction or pick random team colors. Generate 1 to 6 swatches at a time, lock colors you love, check light and dark text readability, and copy color codes.',
    howToSteps: [
      'Choose how many colors to generate (1 to 6) and select a style (Any, Vibrant, Pastel, or Deep).',
      'Click Generate Colors to refresh all unlocked swatches.',
      'Lock favorite swatches, copy HEX, RGB, or HSL codes, or copy the full palette as CSS.',
    ],
    useCases: [
      { title: 'Design & Brand Exploration', description: 'Break out of color habits by rolling fresh starting palettes.' },
      { title: 'Art & Illustration Challenges', description: 'Challenge yourself with a randomly generated 3-color palette.' },
    ],
    faqs: [
      {
        question: 'How does the text contrast check help?',
        answer:
          'Each swatch shows its readability score against both white and dark text so you can quickly see which text color is easiest to read.',
      },
    ],
    relatedSlugs: ['random-image-picker', 'spin-the-wheel', 'random-letter-generator', 'random-date-generator'],
  },
  {
    id: 'random-date-generator',
    slug: 'random-date-generator',
    path: '/random-date-generator',
    name: 'Random Date Generator',
    shortName: 'Date Picker',
    category: 'Numbers & Games',
    tagline: 'Pick random calendar dates across any range with weekday and weekend filters.',
    seoTitle: 'Random Date Generator: Custom Range & Day Filters | RandomPickFlow',
    seoDescription:
      'Generate random dates between any start and end date. Filter for weekdays, weekends, or specific days of the week, prevent duplicates, and export to CSV.',
    intro:
      'Quickly pick random calendar dates for planning, sampling, scheduling challenges, or trivia prompts with simple day-of-week filters.',
    howToSteps: [
      'Set your Start Date and End Date range.',
      'Filter by All Days, Weekdays Only, Weekends Only, or pick specific days of the week.',
      'Select how many dates you need, choose whether to prevent repeats, and generate or export your list.',
    ],
    useCases: [
      { title: 'Planning & Scheduling', description: 'Pick random dates for check-ins, challenges, or creative prompts.' },
      { title: 'Random Spot Checks', description: 'Pick unbiased business days for quality checks or audits.' },
    ],
    faqs: [
      {
        question: 'Are leap years handled accurately?',
        answer: 'Yes. The generator uses exact calendar dates so February 29 is included accurately on leap years.',
      },
    ],
    relatedSlugs: ['random-number-generator', 'random-letter-generator', 'pickflow', 'spin-the-wheel'],
  },
  {
    id: 'pickflow',
    slug: 'pickflow',
    path: '/pickflow',
    name: 'PickFlow Builder',
    shortName: 'PickFlow',
    category: 'Workflows',
    tagline: 'Connect multi-step selection workflows to import, filter, pick, group, and export.',
    seoTitle: 'PickFlow Builder: Visual Random Selection Workflows | RandomPickFlow',
    seoDescription:
      'Automate multi-step selection workflows: import participants, remove duplicates, pick finalists, split into teams, choose captains, and export results.',
    intro:
      'The signature RandomPickFlow studio. Connect multiple selection steps into one reusable workflow and save your favorite setups for later.',
    howToSteps: [
      'Start from a ready-made preset (like 100 Participants to 20 Finalists to 4 Teams and Captains) or build from scratch.',
      'Add, configure, reorder, or pause steps such as Import, Filter, Remove Duplicates, Pick Winners, Teams, Captains, and Random Assignment.',
      'Click Run PickFlow to watch each step complete and inspect the results at every stage.',
      'Save your workflow for reuse or export the final results to CSV, JSON, or PDF.',
    ],
    useCases: [
      { title: 'Tournament & Hackathon Seeding', description: 'Import sign-ups, remove duplicates, select qualifiers, form teams, and pick captains in one click.' },
      { title: 'Multi-Tier Prize Giveaways', description: 'Filter eligible entries, pick grand-prize winners, then randomly assign bonus prizes.' },
      { title: 'Classroom Activity Flows', description: 'Pick today’s active group, divide into stations, and assign project topics automatically.' },
    ],
    faqs: [
      {
        question: 'Can I save and reuse my PickFlow workflows?',
        answer:
          'Yes. Save any multi-step setup so you can reload, edit, and run it again anytime.',
      },
      {
        question: 'Is PickFlow just as fair as Spin the Wheel?',
        answer:
          'Yes. Every winner pick, shuffle, team split, captain pick, and assignment step uses the same unbiased randomization.',
      },
    ],
    relatedSlugs: ['random-team-generator', 'giveaway-picker', 'classroom-picker', 'spin-the-wheel'],
  },
].map((t) => ({
  ...t,
  category: (t.id === 'giveaway-picker' ? 'Names & Teams' : t.category) as ToolMeta['category'],
}));

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolByPath(pathname: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.path === pathname);
}
