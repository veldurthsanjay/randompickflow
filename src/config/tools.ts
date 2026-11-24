import { ToolMeta } from '../types';

export const TOOLS: ToolMeta[] = [
  {
    id: 'spin-the-wheel',
    slug: 'spin-the-wheel',
    path: '/',
    name: 'Spin the Wheel',
    shortName: 'Spin Wheel',
    category: 'Wheel',
    tagline: 'Free spin the wheel online tool, custom wheel spinner, and random wheel spinner with weighted odds and sound effects.',
    seoTitle: 'Spin the Wheel Online: Free Custom Wheel Spinner & Random Wheel Spinner | RandomPickFlow',
    seoDescription:
      'Spin the wheel online with our free spin the wheel tool and custom wheel spinner. Create an online spinning wheel, random wheel spinner, or picker wheel with fair odds.',
    intro:
      'RandomPickFlow is a free spin the wheel online tool, wheel spinner, and random choice picker. Create a custom wheel spinner or online spinning wheel with weighted odds, sound effects, 6 reveal styles, and smart spreadsheet import. Whether you need a spinning wheel for games or a spin wheel for quick decisions, get fair results in seconds.',
    howToSteps: [
      'Type or paste entries into the list editor, or use Smart Import to pull names from CSV, Excel, Word, PDF, or images.',
      'Optionally set weighted random wheel odds, choose multiple winners, or switch reveal styles to Slot Machine, Mystery Box, or Spotlight.',
      'Click Spin or press Spacebar. The random wheel spinner calculates a cryptographically fair pick and lands smoothly on the winning slice.',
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
    faqs: [
      {
        question: 'Is the RandomPickFlow spinning wheel genuinely random?',
        answer:
          'Yes. Every spin uses your browser’s secure random number generator, ensuring every slice has an exact, unbiased chance.',
      },
      {
        question: 'How is RandomPickFlow different from a traditional wheel of names?',
        answer:
          'RandomPickFlow is a privacy-first wheel spinner that processes all entries locally in your browser. Unlike a basic wheel of names, it offers 6 unique reveal styles (Spinning Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, Spotlight), weighted random odds, multi-format file import (PDF, Excel, Word), and multi-step PickFlow workflows.',
      },
      {
        question: 'How does a weighted random wheel work?',
        answer:
          'When weighted mode is enabled, each slice size and winning probability scale proportionally to its assigned weight. The wheel clearly displays a weighted indicator so all participants can verify odds transparently.',
      },
      {
        question: 'Can I import entries from Excel, CSV, or PDF documents?',
        answer:
          'Yes. Open Smart Import inside the entries panel to load participants from CSV, TXT, Excel (.xlsx), Word (.docx), PDF, public Google Sheets links, or photos via built-in optical character recognition.',
      },
      {
        question: 'Do I need an account to save my custom wheel spinner?',
        answer:
          'No. You can create, customize, save, and export unlimited wheels directly in your browser with zero sign-up required.',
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
    tagline: 'Pick a random name or draw multiple winners with a random name picker, name picker wheel, or shuffle reveal.',
    seoTitle: 'Random Name Picker: Fair Name Picker Wheel & Generator | RandomPickFlow',
    seoDescription:
      'Free online random name picker and random name generator. Pick a random name, spin a name picker wheel, and draw multiple unique winners with this fair random picker.',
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
    ],
    faqs: [
      {
        question: 'Can I pick multiple unique winners at once with this random name picker?',
        answer:
          'Yes. In the workspace header, adjust the pick count up to 25 and enable "No-repeat (remove picked)" to guarantee every selected name in the batch is completely distinct.',
      },
      {
        question: 'Is this random name generator suitable as a wheel of names alternative?',
        answer:
          'Yes. In addition to a classic spinning wheel, RandomPickFlow provides dedicated Name Shuffle and Spotlight reveal styles designed specifically for quick, professional name drawings without waiting through long spin animations.',
      },
      {
        question: 'How many names can I import into the name picker wheel?',
        answer:
          'You can paste or import thousands of names instantly. Smart Import automatically trims whitespace, removes blank lines, and cleans up duplicate entries.',
      },
      {
        question: 'Are drawn names saved in my session history?',
        answer:
          'Yes. Every draw is recorded in your local session history so you can review previous winners, restore eliminated names, or export the full log to CSV.',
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
    tagline: 'Free random team generator, group generator, and team randomizer with captains, skill balancing, and pairing rules.',
    seoTitle: 'Random Team Generator: Free Group Generator & Team Randomizer | RandomPickFlow',
    seoDescription:
      'Free random team generator and random group generator. Split rosters with this team generator, team randomizer, and random team picker into balanced squads.',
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
    ],
    faqs: [
      {
        question: 'How does the random team picker balance skills and roles?',
        answer:
          'When you tag participants with roles or skills (such as Senior, Junior, Designer, Developer), the generator stratifies each tag group and distributes members evenly across all generated teams.',
      },
      {
        question: 'How is this random team generator better than a basic team picker wheel or group generator?',
        answer:
          'While a basic team picker wheel only picks one person or team at a time, our complete random team generator and team randomizer splits entire rosters instantly, balances participant skills, assigns fair captains, and supports custom pairing constraints.',
      },
      {
        question: 'Can I force specific people to stay together or stay apart?',
        answer:
          'Yes. Add Keep Together rules for pairs who must collaborate, or Keep Apart rules for competitors or conflicting members. The generator validates your constraints and alerts you if any rules conflict.',
      },
      {
        question: 'Can this random group generator automatically pick team captains?',
        answer:
          'Yes. Enable the "Assign Captains" toggle and the generator will designate one fair, random captain for each team.',
      },
      {
        question: 'What export options are available for generated teams?',
        answer:
          'You can copy individual teams to your clipboard, copy all teams formatted as clean text, or export the complete roster to CSV or styled PDF tables.',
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
    tagline: 'Fair random number generator and number picker with 1 to 100 presets, custom ranges, and no repeats.',
    seoTitle: 'Random Number Generator: Online Number Picker (1 to 100) | RandomPickFlow',
    seoDescription:
      'Free random number generator and random number picker. Generate random numbers 1 to 100 or custom ranges with no duplicates, decimals, sorting, and CSV export.',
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
      { title: 'Research & Statistical Sampling', description: 'Pick random row numbers, participant IDs, or survey indices with cryptographic fairness.' },
      { title: 'Contests, Games & Giveaways', description: 'Generate random numbers 1 to 100 for classroom games, bingo, trivia, or board game counters.' },
    ],
    faqs: [
      {
        question: 'How do I generate a random number 1 to 100?',
        answer:
          'Simply click the "1 to 100" quick preset button, choose how many numbers you need, and click Generate Numbers.',
      },
      {
        question: 'Are generated numbers guaranteed to be unique?',
        answer:
          'Yes. When "Unique numbers only" is checked, the random number picker guarantees no duplicate numbers appear in your generated batch.',
      },
      {
        question: 'Can this random number generator handle decimals and large ranges?',
        answer:
          'Yes. You can specify decimal places from 1 to 6 and configure ranges spanning negative numbers and values up to billions.',
      },
      {
        question: 'What algorithm powers the random number picker?',
        answer:
          'RandomPickFlow uses browser-native secure random number generation, providing uniform, unbiased probability across your entire range.',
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
    tagline: 'Instant 50/50 yes or no wheel and random decision maker with optional Maybe mode.',
    seoTitle: 'Yes or No Wheel: Instant 50/50 Decision Picker | RandomPickFlow',
    seoDescription:
      'Spin our free Yes or No wheel for instant answers. Fair 50/50 yes or no picker and random decision maker with an optional Maybe slice and live tally.',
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
    faqs: [
      {
        question: 'Are the odds on the Yes or No wheel strictly 50/50?',
        answer:
          'Yes. Whether you display 2, 4, 6, or 8 alternating slices, the Yes and No options have exactly equal slice sizes and identical 50% probability.',
      },
      {
        question: 'Can I add a "Maybe" option to the yes or no picker?',
        answer:
          'Yes. Toggle "Include Maybe" in the workspace controls to switch to a balanced 3-way wheel with equal 33.3% odds for Yes, No, and Maybe.',
      },
      {
        question: 'Does the wheel keep track of previous answers?',
        answer:
          'Yes. The session tally records how many times Yes and No have won during your visit, along with a live percentage split.',
      },
      {
        question: 'Can I use keyboard shortcuts to spin the yes or no wheel?',
        answer:
          'Yes. Press the Spacebar on your keyboard anytime to trigger an immediate, fair spin.',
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
    category: 'Names & Teams',
    tagline: 'Fair giveaway picker, random winner picker, and raffle winner picker with backup winners and verified draw receipts.',
    seoTitle: 'Giveaway Picker: Fair Random Winner Picker & Raffle Draw | RandomPickFlow',
    seoDescription:
      'Free giveaway picker, random winner picker, and raffle winner picker. Run an online lucky draw or raffle with primary winners, backups, and verified draw receipts.',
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
    ],
    faqs: [
      {
        question: 'What information is recorded in the downloadable giveaway receipt?',
        answer:
          'Every draw receipt records the giveaway title, timestamp, total entry count, bonus weight status, primary winners, backup alternates, and a tamper-resistant draw reference ID.',
      },
      {
        question: 'How do reserve backup winners work in the raffle winner picker?',
        answer:
          'You can configure 1 to 10 backup alternates alongside your primary winners. Backups are selected from remaining non-winning entries in the same draw batch.',
      },
      {
        question: 'Can entrants earn multiple tickets in an online lucky draw?',
        answer:
          'Yes. You can assign numeric ticket weights (e.g., "Sarah (3)") so participants with bonus entries receive proportional odds.',
      },
      {
        question: 'How does the random winner generator prevent duplicate entries?',
        answer:
          'Click "Remove Duplicates" in the entry list to automatically deduplicate usernames or email addresses before starting the draw.',
      },
    ],
    relatedSlugs: ['spin-the-wheel', 'random-name-picker', 'pickflow', 'random-number-generator'],
  },
  {
    id: 'classroom-picker',
    slug: 'classroom-picker',
    path: '/classroom-picker',
    name: 'Classroom Random Picker',
    shortName: 'Classroom Mode',
    category: 'Education',
    tagline: 'Teacher-ready random student picker, student name picker, and classroom name picker with participation fairness tracking.',
    seoTitle: 'Random Student Picker: Classroom Name Picker & Student Selector | RandomPickFlow',
    seoDescription:
      'Free random student picker and classroom name picker for teachers. Use this random student selector and student name picker to track fairness, rosters, and quiz prompts.',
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
    ],
    faqs: [
      {
        question: 'How does Fairness Mode work in this random student picker?',
        answer:
          'Fairness Mode tracks each student’s pick frequency. Students called fewer times receive higher probability so every student is called before anyone is repeated across class periods.',
      },
      {
        question: 'Can I manage multiple class periods with this student name picker?',
        answer:
          'Yes. You can create separate class tabs (e.g., Period 1, Period 2, Homeroom), each with its own roster, absent student list, and question bank.',
      },
      {
        question: 'How do I handle absent students in a classroom name picker?',
        answer:
          'Simply click the student’s name card or checkbox in your roster to mark them absent. Absent students are excluded from all draws until you toggle them back.',
      },
      {
        question: 'Can I pair student picks with random questions?',
        answer:
          'Yes. In the Question Bank section, add discussion questions or review flashcards. Each draw will pair a selected student with a random question.',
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
    tagline: 'Instant coin flip online tool. Flip a coin with 3D animation, custom labels, and 1 to 10 coins.',
    seoTitle: 'Coin Flip Online: Flip a Coin with 3D Heads or Tails | RandomPickFlow',
    seoDescription:
      'Instant coin flip online tool. Flip a coin with realistic 3D animation, toss 1 to 10 coins simultaneously, customize labels, and track Heads vs Tails percentages.',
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
    faqs: [
      {
        question: 'Is this online coin flip truly 50/50 fair?',
        answer:
          'Yes. Every virtual coin toss uses cryptographic random generation, guaranteeing an exact mathematical 50% probability for Heads and 50% for Tails.',
      },
      {
        question: 'Can I flip multiple coins at the same time?',
        answer:
          'Yes. You can select between 1 and 10 coins to flip simultaneously, and the tool displays both individual coin faces and total tally counts.',
      },
      {
        question: 'Can I change the Heads and Tails text labels?',
        answer:
          'Yes. You can edit the labels to represent options like Yes/No, Pass/Fail, or two player names.',
      },
      {
        question: 'Does the tool record flip history?',
        answer:
          'Yes. A running log shows your total flips, Heads count, Tails count, and live percentage split throughout your session.',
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
    tagline: 'Virtual dice roller online: roll a dice online with 3D D4, D6, D8, D10, D12, D20, and D100 dice.',
    seoTitle: 'Dice Roller Online: Roll a Dice Online (D6 & RPG Dice) | RandomPickFlow',
    seoDescription:
      'Free 3D dice roller online. Roll a dice online with D4, D6, D8, D10, D12, D20, and D100 dice, roll up to 20 dice at once, add modifiers, and see instant totals.',
    intro:
      'Roll a dice online with our full-featured 3D dice roller online. Roll classic 6-sided dice for board games or polyhedral RPG dice (D4, D6, D8, D10, D12, D20, D100) for tabletop campaigns, complete with quantity controls and modifiers.',
    howToSteps: [
      'Select your die type: standard D6 or tabletop polyhedral dice (D4, D8, D10, D12, D20, D100).',
      'Set the number of dice to roll (1 to 20 dice) and add an optional positive or negative modifier (+/-).',
      'Click Roll Dice or tap the dice tray to roll with realistic sound effects and physics.',
      'Review individual dice rolls, modifiers, and your instant sum total in the roll history log.',
    ],
    useCases: [
      { title: 'Board Games & Family Nights', description: 'Roll 1 or 2 D6 dice on your phone or tablet when physical dice are missing or rolled under furniture.' },
      { title: 'Tabletop RPGs (D&D, Pathfinder)', description: 'Roll 2d20 advantage checks, 4d6 stat rolls, or D100 percentage checks with automatic modifier calculations.' },
      { title: 'Classroom Probability Activities', description: 'Conduct hands-on math and probability experiments with multi-dice rolling.' },
    ],
    faqs: [
      {
        question: 'Are dice rolls on this online dice roller unbiased?',
        answer:
          'Yes. Every die face has an exact uniform mathematical probability powered by your browser’s secure random number generator.',
      },
      {
        question: 'What polyhedral dice types are supported?',
        answer:
          'RandomPickFlow supports the complete standard set of 7 polyhedral tabletop dice: D4, D6, D8, D10, D12, D20, and D100.',
      },
      {
        question: 'Can I add modifiers to my roll total?',
        answer:
          'Yes. Enter any positive or negative number in the modifier field (e.g. +3 or -2) and it will be added automatically to your dice sum.',
      },
      {
        question: 'Can I roll multiple dice of the same type at once?',
        answer:
          'Yes. You can roll up to 20 dice simultaneously in a single toss, and view each individual die face alongside the calculated total.',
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
    tagline: 'Free random letter generator and A to Z letter picker with vowel/consonant filters and no-repeat mode.',
    seoTitle: 'Random Letter Generator: Free A to Z Letter Picker | RandomPickFlow',
    seoDescription:
      'Free random letter generator and random letter picker from A to Z. Filter vowels or consonants, exclude letters, prevent repeats, and draw multiple letters.',
    intro:
      'Draw random letters from the English alphabet with our free random letter generator and random letter picker. Filter for vowels only, consonants only, exclude specific letters, draw multiple letters, and prevent repeats for word games.',
    howToSteps: [
      'Choose your alphabet pool: Full Alphabet (A–Z), Vowels Only (A, E, I, O, U), or Consonants Only.',
      'Click any letter in the alphabet grid to exclude difficult letters like Q, X, or Z from your pool.',
      'Select how many letters to draw at once (1 to 26) and optionally turn on No-Repeat mode.',
      'Click Draw Letter to generate fair random letters instantly.',
    ],
    useCases: [
      { title: 'Word Games & Scattergories', description: 'Generate fresh starting letters for category games without repeating used letters in the same round.' },
      { title: 'Classroom Phonics & Spelling Drills', description: 'Draw random letters for phonics practice, handwriting warmups, or vocabulary building.' },
      { title: 'Creative Writing & Improv Prompts', description: 'Pick random letters to constrain poetry, character naming, or alliteration challenges.' },
    ],
    faqs: [
      {
        question: 'Can I exclude specific letters like Q, X, and Z?',
        answer:
          'Yes. In the alphabet exclusion grid, simply click any letter to toggle it on or off from the active drawing pool.',
      },
      {
        question: 'How does No-Repeat mode work in this random letter picker?',
        answer:
          'When No-Repeat mode is active, drawn letters are removed from the pool until all eligible letters have been drawn or you click Reset Pool.',
      },
      {
        question: 'Can I generate multiple letters at once?',
        answer:
          'Yes. You can draw from 1 to 26 letters in a single batch, displayed as bold visual letter cards.',
      },
      {
        question: 'Can I filter for only vowels or only consonants?',
        answer:
          'Yes. Use the one-click pool selector to switch instantly between All Letters, Vowels Only, or Consonants Only.',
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
    tagline: 'Free random color generator and color picker with palette locking, contrast checks, and CSS export.',
    seoTitle: 'Random Color Generator: Color Picker & Palette Builder | RandomPickFlow',
    seoDescription:
      'Free random color generator and random color picker. Generate 1 to 6 harmonious colors, lock favorite swatches, test contrast, and copy HEX, RGB, and CSS.',
    intro:
      'Generate beautiful color palettes with our free random color generator and random color picker. Generate 1 to 6 coordinated swatches, lock your favorites while refreshing others, verify WCAG text readability, and copy HEX, RGB, HSL, or CSS codes.',
    howToSteps: [
      'Choose your tone style: Any Tone, Vibrant, Pastel, or Deep / Dark.',
      'Click Generate Colors or press Spacebar to roll a new set of random color swatches.',
      'Lock swatches you love to keep them pinned while generating new complementary colors.',
      'Check live white and dark text contrast ratios, and click any swatch to copy HEX, RGB, or full palette CSS.',
    ],
    useCases: [
      { title: 'Web Design & Brand Palettes', description: 'Discover fresh website accents, button colors, and theme palettes with built-in contrast compliance.' },
      { title: 'Digital Art & Illustration Challenges', description: 'Challenge yourself by limiting your artwork to a randomly generated 3-to-5-color palette.' },
      { title: 'Sports & Team Uniform Colors', description: 'Select random, high-contrast team colors for hackathon squads, gym classes, or sports matches.' },
    ],
    faqs: [
      {
        question: 'What color formats does this random color generator support?',
        answer:
          'You can copy colors as HEX codes (#7C3AED), RGB values (rgb(124, 58, 237)), HSL values (hsl(263, 76%, 58%)), or as a full CSS variables snippet.',
      },
      {
        question: 'How does the swatch lock feature work in this color picker?',
        answer:
          'Click the lock icon on any swatch to keep that specific color pinned while continuing to roll random colors for the remaining slots.',
      },
      {
        question: 'Does the tool check text contrast accessibility?',
        answer:
          'Yes. Every generated swatch evaluates its contrast ratio against both light and dark text so you know immediately whether text is easily readable.',
      },
      {
        question: 'Can I generate pastel or dark color palettes specifically?',
        answer:
          'Yes. Use the Tone selector to restrict your palette to Vibrant, Pastel, or Deep/Dark shades.',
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
    tagline: 'Free random date generator with custom calendar ranges, weekday/weekend filters, and no repeats.',
    seoTitle: 'Random Date Generator: Pick Random Dates & Weekdays | RandomPickFlow',
    seoDescription:
      'Free random date generator for any date range. Filter by weekdays, weekends, or specific days of the week with no repeats, leap year support, and export.',
    intro:
      'Pick fair calendar dates with our free random date generator and date picker. Specify any start and end date, filter by weekdays, weekends, or specific days of the week, generate unique dates with no repeats, and export your list.',
    howToSteps: [
      'Select your Start Date and End Date range using the calendar pickers.',
      'Apply day-of-week filters: All Days, Weekdays Only, Weekends Only, or select specific days (e.g., Mondays & Fridays).',
      'Choose how many dates to generate and whether to prevent repeat dates.',
      'Generate fair random dates and copy them to your clipboard or export to CSV.',
    ],
    useCases: [
      { title: 'Auditing & Quality Spot-Checks', description: 'Select unbiased business dates across quarters for financial audits or inventory spot-checks.' },
      { title: 'Content Calendars & Scheduling', description: 'Pick random publishing dates or schedule creative challenges throughout the year.' },
      { title: 'History & Trivia Challenges', description: 'Generate random historical dates for classroom history timelines, quiz questions, or study review.' },
    ],
    faqs: [
      {
        question: 'Can I generate only weekdays (Monday through Friday)?',
        answer:
          'Yes. Select the "Weekdays Only" filter to exclude Saturdays and Sundays automatically from your generated dates.',
      },
      {
        question: 'Does this random date generator handle leap years accurately?',
        answer:
          'Yes. The generator adheres strictly to the Gregorian calendar, including February 29 accurately during leap years.',
      },
      {
        question: 'Can I generate multiple unique dates without duplicates?',
        answer:
          'Yes. Check "Unique dates only" and the tool guarantees every generated date in your batch is distinct.',
      },
      {
        question: 'What export options are available for drawn dates?',
        answer:
          'You can copy dates formatted as YYYY-MM-DD to your clipboard or download a clean CSV file.',
      },
    ],
    relatedSlugs: ['random-number-generator', 'random-letter-generator', 'pickflow', 'spin-the-wheel'],
  },
  {
    id: 'random-image-picker',
    slug: 'random-image-picker',
    path: '/random-image-picker',
    name: 'Random Image Picker',
    shortName: 'Image Picker',
    category: 'Wheel',
    tagline: 'Free random image picker and image picker wheel: upload photos, menus, or cards for visual selection.',
    seoTitle: 'Random Image Picker: Image Picker Wheel & Photo Selector | RandomPickFlow',
    seoDescription:
      'Free random image picker and image picker wheel. Upload your own photos or use starter image cards to choose random pictures with smooth spotlight reveal.',
    intro:
      'Make decisions visually with our free random image picker and image picker wheel. Upload your own photos, prize pictures, flashcards, or food menus, or try our built-in starter gallery with smooth spotlight animation.',
    howToSteps: [
      'Upload your own PNG, JPG, or WebP photos in bulk, or use the preloaded sample visual cards.',
      'Add or customize text labels for each picture, or delete images you do not want in the draw.',
      'Click Pick Random Image to animate through your gallery and spotlight the winning photo.',
      'Optionally enable auto-removal to eliminate selected pictures between consecutive rounds.',
    ],
    useCases: [
      { title: 'Visual Food & Dinner Decisions', description: 'Upload appetizing photos of favorite recipes or takeout dishes to solve "what should we eat?" visually.' },
      { title: 'Art & Design Prompts', description: 'Select random reference photos, color moodboards, or character concept cards for daily drawing prompts.' },
      { title: 'Classroom Flashcards & Visual Quizzes', description: 'Draw visual vocabulary cards, anatomy diagrams, or animal cards for interactive student quizzes.' },
    ],
    faqs: [
      {
        question: 'What image formats can I upload to the random image picker?',
        answer:
          'You can upload PNG, JPG, JPEG, and WebP image files. Images are processed locally in your browser for complete privacy.',
      },
      {
        question: 'How is this different from a standard text wheel?',
        answer:
          'Instead of small text slices, the random image picker showcases full visual image cards with custom labels and an engaging spotlight selection animation.',
      },
      {
        question: 'Can I eliminate drawn images across multiple rounds?',
        answer:
          'Yes. Toggle "No-repeat (remove picked)" to eliminate each chosen image card so each picture is selected exactly once.',
      },
      {
        question: 'Are my uploaded photos sent to any server?',
        answer:
          'No. All images are rendered directly in your browser using local object URLs and are never uploaded or stored on external servers.',
      },
    ],
    relatedSlugs: ['spin-the-wheel', 'random-color-picker', 'yes-or-no-wheel', 'classroom-picker'],
  },
  {
    id: 'pickflow',
    slug: 'pickflow',
    path: '/pickflow',
    name: 'PickFlow Builder',
    shortName: 'PickFlow',
    category: 'Workflows',
    tagline: 'Visual multi-step random decision maker: import, filter, pick winners, and generate teams.',
    seoTitle: 'PickFlow Builder: Multi-Step Random Selection Studio | RandomPickFlow',
    seoDescription:
      'Connect multi-step random selection workflows. Import data, filter, pick winners, split into teams, assign captains, and export results in one visual studio.',
    intro:
      'PickFlow Builder is an advanced visual random decision maker. Chain multiple selection steps together: import raw rosters, remove duplicates, pick qualifiers, split into balanced teams, assign captains, and export results in a single click.',
    howToSteps: [
      'Choose a pre-configured template (such as 100 Entrants to 20 Finalists to 4 Teams) or start with a blank workflow canvas.',
      'Add selection steps: Import Data, Deduplicate, Random Pick, Split Teams, Assign Captains, or Random Distribution.',
      'Configure step parameters, reorder steps, and preview intermediate results live at each stage.',
      'Run the workflow, save it to your browser for reuse, and export the final data to CSV, JSON, or PDF.',
    ],
    useCases: [
      { title: 'Hackathons & Esports Tournaments', description: 'Import sign-ups, eliminate duplicate submissions, seed finalist brackets, and assign team captains automatically.' },
      { title: 'Multi-Stage Contests & Raffles', description: 'Filter eligible entries, draw tier-1 grand prize winners, and assign runner-up prize bundles in one flow.' },
      { title: 'Classroom Station Rotations', description: 'Pick today’s discussion leaders, group students into learning stations, and assign topics seamlessly.' },
    ],
    faqs: [
      {
        question: 'Can I save and reuse my custom PickFlow workflows?',
        answer:
          'Yes. You can save any custom workflow setup in your browser and reload it anytime with new participant data.',
      },
      {
        question: 'Is randomization in PickFlow as fair as the spinning wheel?',
        answer:
          'Yes. Every step in PickFlow uses the exact same cryptographically secure random number generation as our individual tools.',
      },
      {
        question: 'What file formats can be imported into a PickFlow workflow?',
        answer:
          'You can import data from CSV, Excel (.xlsx), Word (.docx), plain text, PDF, and public Google Sheets links.',
      },
      {
        question: 'What export formats does PickFlow Builder support?',
        answer:
          'You can export complete workflow outcomes to CSV spreadsheets, formatted JSON, or clean printable PDF summaries.',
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
