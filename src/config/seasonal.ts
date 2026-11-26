export interface SeasonalEventMeta {
  id: 'christmas-2026' | 'new-year-2027';
  name: string;
  year: number;
  targetDate: string; // ISO date string
  status: 'active' | 'upcoming' | 'completed';
  path: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  theme: {
    primaryColor: string;
    accentColor: string;
    badgeBg: string;
    badgeText: string;
    gradient: string;
  };
  tools: SeasonalToolMeta[];
}

export interface SeasonalToolMeta {
  id: string;
  eventId: 'christmas-2026' | 'new-year-2027';
  name: string;
  path: string;
  badge: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  howToSteps: string[];
  useCases: Array<{ title: string; description: string }>;
  capabilities: string[];
  faqs: Array<{ q: string; a: string }>;
  relatedSlugs: string[];
}

export const CHRISTMAS_2026_TOOLS: SeasonalToolMeta[] = [
  {
    id: 'secret-santa-generator',
    eventId: 'christmas-2026',
    name: 'Secret Santa Generator',
    path: '/secret-santa-generator',
    badge: 'Christmas 2026',
    tagline: 'Private, fair Secret Santa name drawings with custom exclusions and zero registration.',
    seoTitle: 'Secret Santa Generator: Free Online Secret Santa Picker & Draw | RandomPickFlow',
    seoDescription:
      'Free online Secret Santa generator with exclusion rules and no email required. Draw names for Christmas gift exchanges with instant private reveal and fair matching.',
    h1: 'Secret Santa Generator',
    intro:
      'Organize your Christmas 2026 gift exchange effortlessly. Add participant names, set optional exclusion rules (like preventing couples from drawing each other), and draw unique Secret Santa matches instantly. Every participant can privately view their assigned recipient on your device or share individually without revealing all assignments.',
    howToSteps: [
      'Enter or paste participant names (one per line, comma-separated, or loaded from a list).',
      'Optionally set exclusion rules to prevent specific participants from drawing each other.',
      'Set an optional suggested gift budget and exchange date.',
      'Click "Draw Secret Santa Matches" to run our cryptographically fair matching algorithm.',
      'Let participants privately reveal their assignment one-by-one, or export the assignment log.',
    ],
    useCases: [
      {
        title: 'Office & Workplace Teams',
        description:
          'Set up department gift exchanges with budget caps and prevent co-leads from drawing each other.',
      },
      {
        title: 'Family Christmas Gatherings',
        description:
          'Keep holiday gift giving affordable by ensuring each family member buys for exactly one person.',
      },
      {
        title: 'Friend Circles & Online Communities',
        description:
          'Coordinate holiday gift swaps quickly with local private reveal and zero sign-up required.',
      },
      {
        title: 'Classroom & Student Exchanges',
        description:
          'Teachers can generate balanced, fair gift exchange pairings with safe, moderated budget guidelines.',
      },
    ],
    capabilities: [
      'Cryptographically fair derangement matching: no participant ever draws themselves',
      'Custom exclusion rules with automatic validation of impossible matching constraints',
      'Private individual reveal mode: hide assignments behind tap-to-reveal cards',
      'Downloadable assignments and clean copy-paste summary',
      'Suggested gift budgets and exchange guidelines for office or family groups',
    ],
    faqs: [
      {
        q: 'Can I use this Secret Santa generator without email or account sign-up?',
        a: 'Yes. RandomPickFlow requires zero registration or email. All matching runs privately in your browser with private tap-to-reveal cards.',
      },
      {
        q: 'How do exclusion rules work?',
        a: 'Exclusion rules allow you to specify participants who cannot draw one another (for example, spouses, siblings, or past year matches). The algorithm validates whether a valid combination exists before drawing.',
      },
      {
        q: 'Will the organizer accidentally see everyone’s Secret Santa assignment?',
        a: 'No. The private reveal mode hides every assignment behind a tap-to-reveal card so each participant can view their own match privately on the screen.',
      },
      {
        q: 'Is this Secret Santa tool completely free to use?',
        a: 'Yes. There are no fees, subscriptions, or limits on the number of participants you can match.',
      },
    ],
    relatedSlugs: [
      'random-name-picker',
      'spin-the-wheel',
      'classroom-picker',
      'christmas-gift-picker',
      'christmas-party-games',
    ],
  },
  {
    id: 'christmas-wishes-generator',
    eventId: 'christmas-2026',
    name: 'Christmas Wishes Generator',
    path: '/christmas-wishes-generator',
    badge: 'Christmas 2026',
    tagline: 'Heartfelt, funny, and professional Christmas wishes and messages for every loved one.',
    seoTitle: 'Christmas Wishes Generator: Merry Christmas Wishes, Messages & Quotes 2026 | RandomPickFlow',
    seoDescription:
      'Generate meaningful Merry Christmas wishes for 2026. Browse heartfelt, funny, romantic, and professional Christmas messages, quotes, WhatsApp status, and greetings.',
    h1: 'Christmas Wishes Generator',
    intro:
      'Find the perfect words for Christmas 2026. Explore hundreds of original Christmas wishes, messages, quotes, and greetings tailored for friends, family, parents, colleagues, clients, and loved ones. Personalize with sender and recipient names, copy with one click, or turn your wish into a beautiful digital greeting card.',
    howToSteps: [
      'Select your recipient relationship (Friends, Family, Parents, Partner, Boss, Client, etc.).',
      'Choose your preferred tone: Heartfelt, Short, Funny, Inspirational, Romantic, or Professional.',
      'Optionally type the recipient and sender names to personalize the message.',
      'Browse through curated wishes or click "Random Wish" for instant inspiration.',
      'Copy to clipboard, share directly via WhatsApp, or click "Create Greeting Card".',
    ],
    useCases: [
      {
        title: 'Holiday Cards & Gift Tags',
        description:
          'Find short, warm messages to handwrite inside physical cards or attach to wrapped gifts.',
      },
      {
        title: 'WhatsApp & Social Status',
        description:
          'Copy festive Instagram captions and WhatsApp greeting messages with holiday emojis.',
      },
      {
        title: 'Professional Corporate Greetings',
        description:
          'Polite, respectful holiday greetings for clients, business partners, employees, and managers.',
      },
      {
        title: 'Family & Long-Distance Loved Ones',
        description:
          'Express gratitude and warmth across distances with emotional, heartfelt Christmas wishes.',
      },
    ],
    capabilities: [
      'Over 80 curated original Christmas wishes across 18 recipient relationships and 12 styles',
      'Live name personalization: instantly see sender and recipient names woven into the wish',
      'One-click copy to clipboard with festive formatting',
      'Direct WhatsApp and Web Share integration',
      'One-click transfer of your chosen wish into the Christmas Greeting Card Maker',
    ],
    faqs: [
      {
        q: 'Can I customize the Christmas wishes with my own name?',
        a: 'Yes. Type your name and the recipient’s name in the personalization inputs, and the generator dynamically updates the message for you.',
      },
      {
        q: 'Are these Christmas wishes free to use commercially for clients and newsletters?',
        a: 'Yes. All generated messages and greetings on RandomPickFlow are free to use in personal cards, company emails, and client holiday greetings.',
      },
      {
        q: 'Can I share a Christmas wish directly to WhatsApp?',
        a: 'Yes. Click the "Share to WhatsApp" button to open WhatsApp with your chosen personalized message pre-filled.',
      },
    ],
    relatedSlugs: [
      'christmas-greeting-card-maker',
      'secret-santa-generator',
      'christmas-countdown',
      'new-year-wishes-generator',
    ],
  },
  {
    id: 'christmas-greeting-card-maker',
    eventId: 'christmas-2026',
    name: 'Christmas Greeting Card Maker',
    path: '/christmas-greeting-card-maker',
    badge: 'Christmas 2026',
    tagline: 'Create custom Christmas 2026 greeting cards with photo upload, festive fonts, and instant export.',
    seoTitle: 'Christmas Greeting Card Maker: Free Merry Christmas Card Generator 2026 | RandomPickFlow',
    seoDescription:
      'Design free Merry Christmas 2026 greeting cards online. Add your photo, custom festive text, choose premium holiday templates, and download high-resolution PNG or JPEG.',
    h1: 'Christmas Greeting Card Maker',
    intro:
      'Design stunning, high-resolution Christmas greeting cards for 2026 in seconds. Choose from elegant festive templates, personalize the greeting text and names, optionally add a family photo, and download your card for free. All photo rendering happens locally in your browser to keep your pictures completely private.',
    howToSteps: [
      'Choose a holiday template (Traditional Red & Gold, Snowy Evergreen, Midnight Sparkle, etc.).',
      'Enter the recipient name, sender name, and your custom Christmas message.',
      'Optionally upload a photo and adjust zoom and position.',
      'Customize fonts, colors, and holiday borders in the live card preview.',
      'Download as a high-resolution PNG or JPEG, or generate a private personalized greeting link.',
    ],
    useCases: [
      {
        title: 'Personalized Family Cards',
        description:
          'Upload a family portrait, add a warm holiday greeting, and share high-res cards with relatives.',
      },
      {
        title: 'Virtual Holiday Greetings',
        description:
          'Send text-based personalized greeting links that animate beautifully when opened by friends.',
      },
      {
        title: 'Printable Holiday Postcards',
        description:
          'Export crystal-clear 1080p graphics ready for printing or attaching to email newsletters.',
      },
      {
        title: 'Social Media & WhatsApp Stories',
        description:
          'Create perfectly proportioned holiday cards to post on Instagram stories and status updates.',
      },
    ],
    capabilities: [
      '5 handcrafted holiday design templates with festive typography and border ornaments',
      'Local client-side photo upload and zoom/position canvas controls: your photos never leave your device',
      'Instant high-resolution PNG and JPEG download',
      'Native Web Share API and one-click WhatsApp sharing',
      'Shareable personalized greeting link with confetti burst when opened by the recipient',
    ],
    faqs: [
      {
        q: 'Do my uploaded photos get saved on a server?',
        a: 'No. All photo processing and card rendering happen strictly inside your browser using HTML5 Canvas. No photos are ever uploaded or stored on any server.',
      },
      {
        q: 'Is there a watermark on downloaded Christmas cards?',
        a: 'No. RandomPickFlow generates clean, professional cards without obtrusive watermarks so your greetings look great.',
      },
      {
        q: 'Can I print the downloaded card on paper?',
        a: 'Yes. The card exports at high resolution, making it suitable for home printing, photo printing, or digital sharing.',
      },
    ],
    relatedSlugs: [
      'christmas-wishes-generator',
      'christmas-countdown',
      'new-year-photo-maker',
      'new-year-wishes-with-name',
    ],
  },
  {
    id: 'christmas-countdown',
    eventId: 'christmas-2026',
    name: 'Christmas Countdown',
    path: '/christmas-countdown',
    badge: 'Christmas 2026',
    tagline: 'Live countdown clock to Christmas Day 2026 with timezone selection and festive snow animation.',
    seoTitle: 'Christmas Countdown 2026: Live Days Till Christmas Clock | RandomPickFlow',
    seoDescription:
      'Track how many days, hours, minutes, and seconds until Christmas Day 2026. Live interactive Christmas countdown timer with local timezones, fullscreen mode, and holiday snow.',
    h1: 'Christmas Countdown 2026',
    intro:
      'Watch the excitement build for Christmas 2026. Track the exact days, hours, minutes, and seconds remaining until December 25, 2026. Features automatic local timezone detection, global city selection, gentle holiday snowfall, fullscreen display mode for classrooms and parties, and celebration animations on Christmas Day.',
    howToSteps: [
      'View the live ticking clock showing days, hours, minutes, and seconds until Christmas.',
      'Check your detected local timezone or select any major global timezone from the dropdown.',
      'Toggle Fullscreen mode for classroom displays, holiday parties, or festive desktop ambiance.',
      'Adjust or toggle the snowfall effect and reduced-motion settings to your preference.',
      'Share the live countdown link with family, students, or colleagues.',
    ],
    useCases: [
      {
        title: 'Classroom & School Displays',
        description:
          'Project the fullscreen countdown on smartboards to build excitement for holiday breaks.',
      },
      {
        title: 'Office Holiday Parties',
        description:
          'Display the live festive clock on party screens as the holiday season approaches.',
      },
      {
        title: 'Family Holiday Anticipation',
        description:
          'Check the countdown daily with kids to track how many sleeps until Santa arrives.',
      },
      {
        title: 'Livestream Overlays & Screens',
        description:
          'Creators can use fullscreen mode as a holiday backdrop for seasonal livestreams.',
      },
    ],
    capabilities: [
      'Accurate millisecond countdown to December 25, 2026 at 00:00:00',
      'Automatic local timezone detection with support for major global timezones',
      'Immersive fullscreen mode with festive typography',
      'Subtle animated snowfall with accessible reduced-motion support',
      'Live Christmas Day celebration state with confetti bursts and holiday greetings',
    ],
    faqs: [
      {
        q: 'How many days until Christmas 2026?',
        a: 'The countdown clock updates live every second based on your local timezone, showing exact days, hours, minutes, and seconds remaining until December 25, 2026.',
      },
      {
        q: 'Can I change the timezone on the Christmas countdown?',
        a: 'Yes. Use the timezone selector dropdown to view the countdown for New York, London, Tokyo, Sydney, Paris, Kolkata, and other global regions.',
      },
      {
        q: 'Does the countdown work on mobile devices?',
        a: 'Yes. The countdown is fully responsive and optimized for mobile screens, tablets, and desktop displays.',
      },
    ],
    relatedSlugs: [
      'new-year-countdown',
      'secret-santa-generator',
      'christmas-wishes-generator',
      'christmas-party-games',
    ],
  },
  {
    id: 'christmas-gift-picker',
    eventId: 'christmas-2026',
    name: 'Christmas Gift Picker',
    path: '/christmas-gift-picker',
    badge: 'Christmas 2026',
    tagline: 'Discover thoughtful holiday gift ideas by budget, relationship, and interests or spin the gift wheel.',
    seoTitle: 'Christmas Gift Picker: Free Random Christmas Gift Ideas & Wheel | RandomPickFlow',
    seoDescription:
      'Find the perfect holiday presents with our free Christmas gift picker and gift wheel. Filter gift ideas by budget, age, and recipient for Secret Santa, family, and colleagues.',
    h1: 'Christmas Gift Picker',
    intro:
      'Take the stress out of holiday shopping with our Christmas Gift Picker. Filter hundreds of creative gift ideas by budget, recipient relationship, and interests, or spin the interactive Christmas Gift Wheel to break decision paralysis and discover unique gifts for Secret Santa, family, friends, and co-workers.',
    howToSteps: [
      'Select your recipient (Secret Santa, Mom, Dad, Friend, Co-worker, Partner, or Kids).',
      'Filter by budget tier (Under $15, $15–$30, $30–$75, or $75+).',
      'Select interest categories (Tech, Cozy, Gourmet, Creative, Games, etc.).',
      'Click "Find Gift Ideas" for instant curated suggestions with helpful buying tips.',
      'Or click "Spin the Gift Wheel" to let chance pick the winning gift idea with festive sound effects!',
    ],
    useCases: [
      {
        title: 'Secret Santa Budget Matching',
        description:
          'Find thoughtful, budget-compliant gifts under $15 or $25 that anyone in the office will appreciate.',
      },
      {
        title: 'Hard-to-Shop-For Relatives',
        description:
          'Get fresh, practical gift recommendations for parents, in-laws, and teens beyond generic gift cards.',
      },
      {
        title: 'Holiday Party Gift Swaps',
        description:
          'Discover crowd-pleasing White Elephant and Yankee Swap gifts that spark laughter and trading.',
      },
      {
        title: 'Last-Minute Shopping Ideas',
        description:
          'Quickly generate creative experiential, digital, or easily sourced holiday presents.',
      },
    ],
    capabilities: [
      'Database of over 60 practical, crowd-pleasing gift suggestions categorized by price and recipient',
      'Interactive Christmas Gift Wheel: loads filtered ideas into our spinning wheel engine',
      'Helpful context on why each gift idea works well and budget estimation tags',
      'One-click export of your curated shopping shortlist to text or print',
      'Seamless integration with Secret Santa Generator and holiday planning tools',
    ],
    faqs: [
      {
        q: 'Are the gift suggestions tied to specific affiliate sponsors?',
        a: 'No. All gift suggestions are unbiased, practical recommendations designed to inspire your shopping rather than push sponsored products.',
      },
      {
        q: 'Can I add my own gift ideas into the Christmas Gift Wheel?',
        a: 'Yes. Once loaded into the wheel, you can freely edit, add, or remove entries to match your exact options.',
      },
      {
        q: 'How does the gift wheel decide what to pick?',
        a: 'The gift wheel uses your browser’s cryptographically secure random number generator to select an option with uniform, fair probability.',
      },
    ],
    relatedSlugs: [
      'secret-santa-generator',
      'spin-the-wheel',
      'christmas-party-games',
      'new-year-resolution-wheel',
    ],
  },
  {
    id: 'christmas-party-games',
    eventId: 'christmas-2026',
    name: 'Christmas Party Games',
    path: '/christmas-party-games',
    badge: 'Christmas 2026',
    tagline: 'Holiday truth or dare, festive trivia, charades, challenges, and party wheel for holiday gatherings.',
    seoTitle: 'Christmas Party Games: Holiday Trivia, Charades & Party Wheel | RandomPickFlow',
    seoDescription:
      'Play free online Christmas party games for family gatherings and office parties. Features Christmas trivia, holiday truth or dare, charades, challenges, and interactive party wheels.',
    h1: 'Christmas Party Games',
    intro:
      'Keep your holiday gathering entertaining and lively. RandomPickFlow’s Christmas Party Games hub brings together festive Truth or Dare, Christmas Trivia with live scoring, Holiday Charades and Pictionary prompts, Minute-to-Win-It challenges, and a dedicated Christmas Party Wheel for turns, toasts, and dares.',
    howToSteps: [
      'Choose your game mode: Christmas Trivia, Truth or Dare, Holiday Charades, Challenges, or Party Wheel.',
      'Select family-friendly or adult/office difficulty settings.',
      'Click to draw random cards or spin the wheel to select players and activities.',
      'Track scores in Trivia mode or use the built-in timer for charades and challenges.',
      'Play smoothly on mobile, tablet, or projected on a TV screen for group fun.',
    ],
    useCases: [
      {
        title: 'Office Holiday Gatherings',
        description:
          'Break the ice with festive trivia questions, collaborative challenges, and party wheel dares.',
      },
      {
        title: 'Christmas Eve Family Nights',
        description:
          'Entertain multi-generational family groups with clean, hilarious charades and holiday song prompts.',
      },
      {
        title: 'Virtual & Remote Holiday Parties',
        description:
          'Share your screen on Zoom, Teams, or Google Meet to run trivia rounds and live wheel spins.',
      },
      {
        title: 'Classroom Holiday Celebrations',
        description:
          'Engage students with educational holiday trivia, team generators, and festive guessing games.',
      },
    ],
    capabilities: [
      '5 interactive party game modes in one accessible web application',
      'Curated holiday trivia bank covering Christmas movies, music, traditions, and geography',
      'Truth or Dare cards with clean family-friendly and lively party modes',
      'Charades word generator with 60-second turn timer',
      'Festive Party Wheel with customizable holiday forfeits, carols, and rewards',
    ],
    faqs: [
      {
        q: 'Are these Christmas party games suitable for kids and families?',
        a: 'Yes. All game modes include a Family-Friendly toggle that ensures prompts, trivia, and dares are wholesome and suitable for all ages.',
      },
      {
        q: 'Do guests need to download an app or register to play?',
        a: 'No. The party games run entirely in any web browser without downloads, accounts, or fees.',
      },
      {
        q: 'Can I project the games onto a TV or smartboard?',
        a: 'Yes. The interface is responsive and includes a fullscreen button ideal for living room TVs, projectors, and classroom smartboards.',
      },
    ],
    relatedSlugs: [
      'dice-roller',
      'coin-flip',
      'random-team-generator',
      'new-year-party-games',
      'secret-santa-generator',
    ],
  },
];

export const NEW_YEAR_2027_TOOLS: SeasonalToolMeta[] = [
  {
    id: 'new-year-wishes-generator',
    eventId: 'new-year-2027',
    name: 'New Year Wishes Generator',
    path: '/new-year-wishes-generator',
    badge: 'Happy New Year 2027',
    tagline: 'Original Happy New Year 2027 wishes in English, Hindi, Telugu, Tamil, and more languages.',
    seoTitle: 'Happy New Year 2027 Wishes: Messages, Quotes & Status in Multiple Languages | RandomPickFlow',
    seoDescription:
      'Generate original Happy New Year 2027 wishes, greetings, and quotes. Browse multilingual New Year messages for friends, family, and colleagues in English, Hindi, Telugu, and more.',
    h1: 'Happy New Year 2027 Wishes Generator',
    intro:
      'Welcome 2027 with warm, inspiring, and original New Year wishes. Explore carefully reviewed messages across multiple categories (Inspirational, Short, Funny, Romantic, and Professional) and authentic multilingual greetings in English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Spanish. Personalize with names and share instantly.',
    howToSteps: [
      'Select your preferred language (English, Hindi, Telugu, Tamil, Spanish, etc.).',
      'Choose the recipient category (Friends, Family, Parents, Colleagues, Clients, or Loved Ones).',
      'Select a tone: Inspirational, Funny, Short & Sweet, Professional, or Emotional.',
      'Optionally type names to personalize the message.',
      'Copy to clipboard, share directly to WhatsApp, or turn it into a 2027 digital greeting card.',
    ],
    useCases: [
      {
        title: 'Midnight WhatsApp Broadcasts',
        description:
          'Send fresh, non-cliché Happy New Year 2027 messages to friends, family groups, and broadcast lists.',
      },
      {
        title: 'Professional Corporate Greetings',
        description:
          'Warm, respectful New Year wishes for clients, team members, supervisors, and partners.',
      },
      {
        title: 'Instagram & Social Media Captions',
        description:
          'Find short, punchy 2027 quotes and captions paired with celebratory emojis for your NYE photos.',
      },
      {
        title: 'Authentic Regional Language Greetings',
        description:
          'Send genuine native-script greetings in Hindi, Telugu, Tamil, and other regional languages.',
      },
    ],
    capabilities: [
      'Over 100 genuine, human-reviewed New Year wishes across 9 languages and 12 tones',
      'Accurate regional language scripts: Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Spanish',
      'Dynamic name personalization: weave sender and recipient names into the text',
      'One-click copy and formatted WhatsApp sharing',
      'One-click transition to New Year Wishes With Name card maker',
    ],
    faqs: [
      {
        q: 'Are the multilingual New Year wishes accurate native translations?',
        a: 'Yes. All regional language greetings have been human-reviewed for cultural authenticity and warmth, avoiding unnatural machine translation.',
      },
      {
        q: 'Can I copy and send these wishes to my WhatsApp contacts?',
        a: 'Yes. Click the WhatsApp icon to open a pre-formatted message or use the Copy button to paste anywhere.',
      },
      {
        q: 'Is there a limit on how many wishes I can generate?',
        a: 'No. You can browse, filter, and generate as many wishes as you need completely free.',
      },
    ],
    relatedSlugs: [
      'new-year-wishes-with-name',
      'new-year-countdown',
      'new-year-resolution-wheel',
      'christmas-wishes-generator',
    ],
  },
  {
    id: 'new-year-wishes-with-name',
    eventId: 'new-year-2027',
    name: 'New Year Wishes With Name',
    path: '/new-year-wishes-with-name',
    badge: 'Happy New Year 2027',
    tagline: 'Create personalized Happy New Year 2027 greeting cards with your name and custom messages.',
    seoTitle: 'Happy New Year 2027 Wishes With Name: Personalized Card Maker | RandomPickFlow',
    seoDescription:
      'Create personalized Happy New Year 2027 wishes with your name. Choose premium 2027 card templates, customize messages, download high-res images, and share personalized greeting links.',
    h1: 'Happy New Year 2027 Wishes With Name',
    intro:
      'Send a memorable personal greeting for 2027. Enter your name and your recipient’s name, select a festive template (Midnight Gold, Champagne Fireworks, Neon Celebration), choose or write an inspiring message, and generate a customized greeting card. Download as a high-resolution image or share a private animated greeting link.',
    howToSteps: [
      'Enter your name (Sender) and your friend’s or family member’s name (Recipient).',
      'Choose from premium 2027 design themes (Midnight Gold, Festive Sparkler, Elegant Navy, Fireworks).',
      'Select a pre-written 2027 message or write your own custom greeting.',
      'Preview your personalized card in real-time with festive animations.',
      'Download high-res PNG/JPEG or share a personalized greeting link directly to WhatsApp.',
    ],
    useCases: [
      {
        title: 'Virtual Greeting Links for Friends',
        description:
          'Send personalized links that open with a confetti celebration and your personal note.',
      },
      {
        title: 'High-Resolution Downloadable Cards',
        description:
          'Export crystal-clear images to post on WhatsApp status, Instagram stories, or print as cards.',
      },
      {
        title: 'Corporate & Client Appreciation',
        description:
          'Personalize professional 2027 cards from your team or company for clients and partners.',
      },
      {
        title: 'Social Group Greetings',
        description:
          'Create dedicated custom cards for family group chats, hobby clubs, and alumni networks.',
      },
    ],
    capabilities: [
      '5 premium 2027 festive card themes with gold foil and fireworks visual styling',
      'Live dynamic preview with editable typography, fonts, and message text',
      'Instant high-resolution PNG and JPEG download directly in the browser',
      'Interactive personalized greeting links with automated celebration animation on open',
      'No registration, accounts, or watermarks required',
    ],
    faqs: [
      {
        q: 'How does the personalized greeting link work for recipients?',
        a: 'When your recipient opens your shared link, the greeting card displays your names and custom message accompanied by a celebratory confetti burst. They can also tap to create their own greeting in return.',
      },
      {
        q: 'Are personalized greeting links indexed by Google?',
        a: 'No. Parameterized personal links are automatically marked with noindex metadata to protect your personal privacy and prevent duplicate search results.',
      },
      {
        q: 'Can I download the card to my phone gallery?',
        a: 'Yes. Tapping the Download button saves a high-quality JPEG or PNG directly to your device storage or camera roll.',
      },
    ],
    relatedSlugs: [
      'new-year-wishes-generator',
      'new-year-photo-maker',
      'new-year-countdown',
      'christmas-greeting-card-maker',
    ],
  },
  {
    id: 'new-year-photo-maker',
    eventId: 'new-year-2027',
    name: 'New Year Photo Maker',
    path: '/new-year-photo-maker',
    badge: 'Happy New Year 2027',
    tagline: 'Add your photo into festive 2027 photo frames for WhatsApp status, Instagram, and wallpaper.',
    seoTitle: 'New Year Photo Maker 2027: Free Happy New Year Photo Frames & Editor | RandomPickFlow',
    seoDescription:
      'Create Happy New Year 2027 photos online with festive frames, custom text, and local browser processing. Perfect for WhatsApp status, Instagram posts, stories, and wallpapers.',
    h1: 'New Year Photo Maker 2027',
    intro:
      'Transform your favorite photos into celebration memories for 2027. Choose from premium Happy New Year 2027 frames, upload a picture from your device, adjust position and scale with easy touch controls, add custom greeting text, and download your festive image in seconds. All photo processing happens privately in your browser.',
    howToSteps: [
      'Select your target format: WhatsApp Status / Story (9:16), Square Post (1:1), or Landscape Banner (16:9).',
      'Choose a premium 2027 frame design (Golden Sparkler, Midnight Fireworks, Champagne Bokeh, etc.).',
      'Upload a photo from your device. Use intuitive zoom and pan controls to position your picture perfectly.',
      'Optionally type your name, year, or a custom celebratory message.',
      'Download your high-resolution finished photo as PNG or JPEG, or share directly via Web Share.',
    ],
    useCases: [
      {
        title: 'WhatsApp Status & Instagram Stories',
        description:
          'Create vertical 9:16 celebration images with golden 2027 frames for social status updates.',
      },
      {
        title: 'Profile Pictures & Avatars',
        description:
          'Frame your display photo with elegant 2027 New Year accents for WhatsApp, Telegram, and Discord.',
      },
      {
        title: 'Family Keepsake Photos',
        description:
          'Commemorate New Year’s Eve with loved ones inside a custom dated photo frame.',
      },
      {
        title: 'Desktop & Phone Wallpapers',
        description:
          'Design inspiring 2027 wallpapers featuring your favorite memories and personal goals.',
      },
    ],
    capabilities: [
      'Strict local-device processing: your uploaded pictures are never transmitted or stored on any server',
      'Multiple aspect ratios: 9:16 Story/Status, 1:1 Square, and 16:9 Landscape',
      'Smooth canvas pan and zoom controls optimized for mobile touchscreens and desktop mice',
      'Curated 2027 golden typography and festive fireworks frame overlays',
      'High-resolution export with Web Share and WhatsApp integration',
    ],
    faqs: [
      {
        q: 'Is my photo uploaded to your servers when using the Photo Maker?',
        a: 'No. Photo editing is executed entirely within your browser via the HTML5 Canvas API. Your photos never leave your device.',
      },
      {
        q: 'Which image formats are supported?',
        a: 'You can upload JPEG, PNG, WebP, or camera photos directly from your phone or computer.',
      },
      {
        q: 'Can I use this tool on iPhone and Android mobile devices?',
        a: 'Yes. The tool features touch-friendly drag-to-position and pinch-to-zoom controls designed specifically for mobile browsers.',
      },
    ],
    relatedSlugs: [
      'new-year-wishes-with-name',
      'new-year-countdown',
      'christmas-greeting-card-maker',
      'image-picker',
    ],
  },
  {
    id: 'new-year-countdown',
    eventId: 'new-year-2027',
    name: 'New Year Countdown 2027',
    path: '/new-year-countdown',
    badge: 'Happy New Year 2027',
    tagline: 'Live countdown to 2027 with timezone selection, midnight fireworks, and fullscreen party mode.',
    seoTitle: 'New Year Countdown 2027: Live Midnight Clock & Fireworks Timer | RandomPickFlow',
    seoDescription:
      'Countdown to Happy New Year 2027 live. Track days, hours, minutes, and seconds until 2027 with local timezone support, fullscreen party mode, fireworks, and midnight celebration.',
    h1: 'New Year Countdown 2027',
    intro:
      'Count down every second to 2027. Experience a live, millisecond-accurate countdown to midnight January 1, 2027. Features automatic local timezone detection, world timezone selector, fullscreen party display mode, interactive celebratory confetti, optional midnight sound effects, and celebration animations when the clock strikes midnight.',
    howToSteps: [
      'Watch the live ticking clock showing days, hours, minutes, and seconds remaining until 2027.',
      'Check your detected local timezone or choose any global city to follow world midnight celebrations.',
      'Toggle Fullscreen mode for living room TVs, office celebrations, and party projections.',
      'Enable optional celebration sound and test confetti with interactive buttons.',
      'Watch the midnight celebration trigger fireworks, confetti, and festive 2027 greetings.',
    ],
    useCases: [
      {
        title: 'New Year’s Eve Party Centerpiece',
        description:
          'Connect your laptop to a living room TV or projector for a sleek, synchronized countdown clock.',
      },
      {
        title: 'Global Midnight Tracking',
        description:
          'Switch timezones from Sydney to Tokyo, London, and New York to celebrate as each region rings in 2027.',
      },
      {
        title: 'Livestream Overlays & Virtual Bashes',
        description:
          'Streamers and remote teams can feature the clock on stream to count down together.',
      },
      {
        title: 'Classroom & Office End-of-Year Wrap-ups',
        description:
          'Count down to the final hours before the holiday break with students and colleagues.',
      },
    ],
    capabilities: [
      'Real-time synchronized countdown to January 1, 2027 at 00:00:00',
      'Automatic detection of visitor timezone with quick global timezone switcher',
      'Cinema-grade fullscreen mode with dark midnight aesthetic and gold numerals',
      'Automated midnight celebration: multi-stage confetti burst and Happy New Year 2027 graphics',
      'Reduced-motion accessibility toggle and optional user-triggered celebratory chime',
    ],
    faqs: [
      {
        q: 'How many days are left until New Year 2027?',
        a: 'The countdown clock updates continuously every second to show the exact days, hours, minutes, and seconds remaining until midnight January 1, 2027 in your chosen timezone.',
      },
      {
        q: 'Can I follow the New Year countdown in different timezones around the world?',
        a: 'Yes. Select cities like Sydney, Tokyo, Dubai, London, or New York from the timezone menu to celebrate as 2027 arrives across the globe.',
      },
      {
        q: 'What happens when the countdown reaches zero?',
        a: 'At midnight, the clock seamlessly shifts into a vibrant celebration screen with digital fireworks, confetti bursts, and festive 2027 greetings.',
      },
    ],
    relatedSlugs: [
      'christmas-countdown',
      'new-year-party-games',
      'new-year-resolution-wheel',
      'new-year-wishes-generator',
    ],
  },
  {
    id: 'new-year-resolution-wheel',
    eventId: 'new-year-2027',
    name: 'New Year Resolution Wheel',
    path: '/new-year-resolution-wheel',
    badge: 'Happy New Year 2027',
    tagline: 'Spin the wheel to discover inspiring 2027 resolutions across fitness, career, finance, and wellness.',
    seoTitle: 'New Year Resolution Wheel 2027: Free Resolution Generator & Goals Picker | RandomPickFlow',
    seoDescription:
      'Spin the 2027 New Year resolution wheel to discover actionable goals for fitness, career, finances, learning, and wellness. Customize entries or let chance pick your 2027 focus.',
    h1: 'New Year Resolution Wheel 2027',
    intro:
      'Make 2027 your most transformative year. Overcome resolution fatigue with our interactive New Year Resolution Wheel. Spin through curated, achievable goals spanning Health & Fitness, Career Growth, Financial Savings, Relationships, Mental Wellness, and New Skills, or customize the wheel with your personal ambitions.',
    howToSteps: [
      'Choose a goal category (Health & Fitness, Career, Money & Savings, Personal Growth, etc.) or load All Goals.',
      'Review the pre-loaded actionable resolutions or add your own custom goals to the list.',
      'Click Spin or press Spacebar. The wheel calculates an unbiased pick with celebratory sound effects.',
      'Review your winning resolution, click "Lock In Resolution" to create a shareable goal card, or spin again.',
      'Export your 2027 resolution list or save it to your browser for tracking throughout the year.',
    ],
    useCases: [
      {
        title: 'Breaking Decision Overwhelm',
        description:
          'Find a clear, actionable starting focus for 2027 instead of making an unrealistic list of 20 goals.',
      },
      {
        title: 'Fun New Year’s Eve Party Activity',
        description:
          'Pass the wheel around at dinner or parties to let friends and family discover fun personal challenges.',
      },
      {
        title: 'Team & Workplace Motivation',
        description:
          'Spin in January team retrospectives to select professional development or wellness team habits.',
      },
      {
        title: 'Classroom Goal Setting',
        description:
          'Teachers can spin with students to select reading goals, kindness challenges, or study habits.',
      },
    ],
    capabilities: [
      'Over 60 curated, positive, and realistic resolutions divided into 8 life categories',
      'Interactive spinning wheel engine with custom weights, sound effects, and confetti reveal',
      'Full entry customization: edit, delete, or add personal ambitions',
      'Export resolution cards as clean images or copy text for social status and vision boards',
      'Save custom resolution wheels locally in your browser for year-long reference',
    ],
    faqs: [
      {
        q: 'Can I add my own custom resolutions to the wheel?',
        a: 'Yes. You can edit any existing slice or type your own custom resolutions into the entries list. The wheel updates in real time.',
      },
      {
        q: 'What categories of resolutions are available?',
        a: 'Categories include Health & Fitness, Career & Skills, Money & Savings, Relationships & Family, Mental Wellness, Travel & Adventure, Learning, and Daily Habits.',
      },
      {
        q: 'Is the resolution selection fair and random?',
        a: 'Yes. Every spin uses your browser’s cryptographically secure random number generator with equal or weighted probability.',
      },
    ],
    relatedSlugs: [
      'spin-the-wheel',
      'yes-or-no-wheel',
      'random-name-picker',
      'new-year-party-games',
      'saved-wheels',
    ],
  },
  {
    id: 'new-year-party-games',
    eventId: 'new-year-2027',
    name: 'New Year Party Games',
    path: '/new-year-party-games',
    badge: 'Happy New Year 2027',
    tagline: 'New Year’s Eve truth or dare, 2026 year-in-review trivia, charades, and party wheel challenges.',
    seoTitle: 'New Year Party Games 2027: NYE Trivia, Truth or Dare & Party Wheel | RandomPickFlow',
    seoDescription:
      'Free New Year’s Eve party games for 2027 celebrations. Features NYE trivia, year-in-review questions, truth or dare, charades, minute-to-win-it challenges, and interactive party wheels.',
    h1: 'New Year Party Games 2027',
    intro:
      'Elevate your New Year’s Eve 2027 celebration. Whether hosting friends, ringing in the new year with family, or organizing an office send-off, this party suite provides Year-in-Review Trivia, NYE Truth or Dare, Charades prompts, Minute-to-Win-It challenges, and an interactive Party Wheel for party dares, toasts, and music duties.',
    howToSteps: [
      'Select your party game: NYE Trivia, Truth or Dare, Charades, Challenges, or Party Wheel.',
      'Choose your group style: Family-Friendly or Friends & Party mode.',
      'Tap to draw random cards, start 60-second turn timers, or spin the wheel.',
      'Track party trivia scores or use the team generator to divide guests into competing squads.',
      'Display smoothly on mobile phones or cast to a large living room TV for group engagement.',
    ],
    useCases: [
      {
        title: 'New Year’s Eve Living Room Parties',
        description:
          'Keep guests laughing and entertained in the hours leading up to the midnight countdown.',
      },
      {
        title: 'Office Year-End Celebrations',
        description:
          'Unwind with colleagues through collaborative year-in-review trivia and lighthearted challenges.',
      },
      {
        title: 'Family Gathering Entertainment',
        description:
          'Clean, inclusive games that keep kids, parents, and grandparents playing together happily.',
      },
      {
        title: 'Virtual Midnight Parties',
        description:
          'Host online gatherings on Zoom or Discord with shared-screen party wheels and trivia rounds.',
      },
    ],
    capabilities: [
      '5 comprehensive New Year’s Eve game modes built into one responsive web interface',
      'Curated Year-in-Review trivia covering global culture, science, sports, and holiday traditions',
      'NYE Truth or Dare cards featuring reflective questions and lively party dares',
      'Interactive Party Wheel for selecting toasts, music choices, and midnight dance-offs',
      'Integrated team builder to quickly divide party guests into balanced competition teams',
    ],
    faqs: [
      {
        q: 'Do guests need an account or app download to play?',
        a: 'No. The party games run directly in any web browser without downloads or sign-ups.',
      },
      {
        q: 'Can we play these games on a living room TV?',
        a: 'Yes. The interface is optimized for large screens with a dedicated fullscreen toggle.',
      },
      {
        q: 'Are the New Year party games safe for family gatherings?',
        a: 'Yes. The Family-Friendly mode filters out mature topics, making every prompt wholesome and enjoyable for all ages.',
      },
    ],
    relatedSlugs: [
      'new-year-countdown',
      'new-year-resolution-wheel',
      'christmas-party-games',
      'random-team-generator',
      'dice-roller',
    ],
  },
];

export const SEASONAL_EVENTS: SeasonalEventMeta[] = [
  {
    id: 'christmas-2026',
    name: 'Christmas 2026',
    year: 2026,
    targetDate: '2026-12-25T00:00:00',
    status: 'active',
    path: '/christmas-2026',
    seoTitle: 'Christmas 2026: Secret Santa, Wishes, Card Maker & Countdown | RandomPickFlow',
    seoDescription:
      'Celebrate Christmas 2026 with free online tools. Includes our Secret Santa generator, personalized Christmas wishes, greeting card maker, gift ideas, games, and live countdown.',
    h1: 'Christmas 2026 Tools & Celebrations',
    intro:
      'Welcome to the Christmas 2026 celebration hub on RandomPickFlow. Discover a complete suite of free, private, and easy-to-use holiday tools: draw Secret Santa names without email, generate personalized Christmas wishes, craft photo greeting cards, explore holiday gift ideas, play party games, and follow the live Christmas countdown.',
    theme: {
      primaryColor: '#DC2626',
      accentColor: '#16A34A',
      badgeBg: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20',
      badgeText: 'Christmas 2026',
      gradient: 'from-red-600 via-rose-600 to-emerald-700',
    },
    tools: CHRISTMAS_2026_TOOLS,
  },
  {
    id: 'new-year-2027',
    name: 'Happy New Year 2027',
    year: 2027,
    targetDate: '2027-01-01T00:00:00',
    status: 'active',
    path: '/happy-new-year-2027',
    seoTitle: 'Happy New Year 2027: Wishes, Photo Maker, Countdown & Resolution Wheel | RandomPickFlow',
    seoDescription:
      'Ring in Happy New Year 2027 with free online tools: multilingual New Year wishes, personalized greeting cards with names, 2027 photo frames, live countdown, and resolution wheel.',
    h1: 'Happy New Year 2027 Tools & Celebrations',
    intro:
      'Celebrate Happy New Year 2027 with RandomPickFlow. Explore original multilingual New Year wishes, design custom 2027 greeting cards with your name, frame your celebration photos, spin the New Year resolution wheel, play party games, and watch the live midnight countdown with fireworks and confetti.',
    theme: {
      primaryColor: '#F59E0B',
      accentColor: '#8B5CF6',
      badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      badgeText: 'Happy New Year 2027',
      gradient: 'from-amber-500 via-violet-600 to-indigo-900',
    },
    tools: NEW_YEAR_2027_TOOLS,
  },
];

export const ALL_SEASONAL_TOOLS: SeasonalToolMeta[] = [
  ...CHRISTMAS_2026_TOOLS,
  ...NEW_YEAR_2027_TOOLS,
];

export function getSeasonalToolByPath(path: string): SeasonalToolMeta | undefined {
  return ALL_SEASONAL_TOOLS.find((t) => t.path === path);
}

export function getSeasonalEventById(id: string): SeasonalEventMeta | undefined {
  return SEASONAL_EVENTS.find((e) => e.id === id);
}

export function getSeasonalEventByPath(path: string): SeasonalEventMeta | undefined {
  return SEASONAL_EVENTS.find((e) => e.path === path);
}
