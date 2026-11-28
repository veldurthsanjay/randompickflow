export interface SeasonalWish {
  id: string;
  text: string;
  category: 'heartfelt' | 'funny' | 'short' | 'inspirational' | 'romantic' | 'professional' | 'religious' | 'caption';
  relationship?: 'friends' | 'family' | 'parents' | 'partner' | 'colleagues' | 'general';
  language: string; // 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'mr' | 'bn' | 'es'
  languageName?: string;
}

export interface GiftIdea {
  id: string;
  title: string;
  priceRange: '<$15' | '$15-$30' | '$30-$75' | '$75+';
  recipients: string[];
  interests: string[];
  description: string;
}

export interface PartyTriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PartyPrompt {
  id: string;
  type: 'truth' | 'dare' | 'charade' | 'challenge';
  text: string;
  familyFriendly: boolean;
}

export const CHRISTMAS_WISHES: SeasonalWish[] = [
  // Friends
  {
    id: 'cw-fr-1',
    category: 'heartfelt',
    relationship: 'friends',
    language: 'en',
    text: 'Merry Christmas, {recipient}! Having a friend like you makes the holiday season twice as bright. Wishing you endless joy, laughter, and warm moments with those you love. — {sender}',
  },
  {
    id: 'cw-fr-2',
    category: 'funny',
    relationship: 'friends',
    language: 'en',
    text: 'Merry Christmas, {recipient}! May your holiday feast be delicious, your drinks be cold, and Santa forget everything you did this year! Cheers from {sender}!',
  },
  {
    id: 'cw-fr-3',
    category: 'short',
    relationship: 'friends',
    language: 'en',
    text: 'Warmest Christmas wishes to an incredible friend! Have a magical holiday, {recipient}! — {sender}',
  },
  {
    id: 'cw-fr-4',
    category: 'inspirational',
    relationship: 'friends',
    language: 'en',
    text: 'May the peace and beauty of this Christmas season follow you into every day of the coming year. So grateful for your friendship, {recipient}. — {sender}',
  },

  // Family
  {
    id: 'cw-fam-1',
    category: 'heartfelt',
    relationship: 'family',
    language: 'en',
    text: 'Merry Christmas to the heart of our family, {recipient}! May our home be filled with laughter, love, and sweet holiday memories that last a lifetime. With all my love, {sender}.',
  },
  {
    id: 'cw-fam-2',
    category: 'funny',
    relationship: 'family',
    language: 'en',
    text: 'Christmas with family means great food, chaotic gift wrapping, and pretending we are all on Santa’s nice list. Merry Christmas, {recipient}! — {sender}',
  },
  {
    id: 'cw-fam-3',
    category: 'short',
    relationship: 'family',
    language: 'en',
    text: 'Wishing you peace, health, and holiday happiness, {recipient}. Merry Christmas! — {sender}',
  },

  // Parents (Mom, Dad)
  {
    id: 'cw-par-1',
    category: 'heartfelt',
    relationship: 'parents',
    language: 'en',
    text: 'Dear {recipient}, thank you for making every Christmas magical since childhood. Your love and warmth are the best gifts I could ever receive. Merry Christmas! — {sender}',
  },
  {
    id: 'cw-par-2',
    category: 'inspirational',
    relationship: 'parents',
    language: 'en',
    text: 'To my wonderful parents, {recipient}: may your holiday season be as generous, warm, and comforting as the love you’ve given me every single day. Merry Christmas! — {sender}',
  },

  // Partner (Boyfriend, Girlfriend, Husband, Wife)
  {
    id: 'cw-rom-1',
    category: 'romantic',
    relationship: 'partner',
    language: 'en',
    text: 'Merry Christmas to the love of my life, {recipient}. Being wrapped in your love is the only Christmas present I will ever need. Forever yours, {sender}.',
  },
  {
    id: 'cw-rom-2',
    category: 'romantic',
    relationship: 'partner',
    language: 'en',
    text: 'Snow may fall outside, but you make my heart warm and bright. Happy holidays, {recipient}! You are my favorite Christmas miracle. — {sender}',
  },
  {
    id: 'cw-rom-3',
    category: 'funny',
    relationship: 'partner',
    language: 'en',
    text: 'All I want for Christmas is you... and maybe that extra dessert we baked! Merry Christmas, my love {recipient}! — {sender}',
  },

  // Colleagues & Professional
  {
    id: 'cw-prof-1',
    category: 'professional',
    relationship: 'colleagues',
    language: 'en',
    text: 'Warmest holiday greetings, {recipient}! Thank you for your collaboration and outstanding dedication throughout the year. Wishing you and your family a restful Christmas. — {sender}',
  },
  {
    id: 'cw-prof-2',
    category: 'professional',
    relationship: 'colleagues',
    language: 'en',
    text: 'Wishing you a joyful holiday season and a prosperous New Year, {recipient}. It has been a true pleasure working alongside you this year. Happy holidays from {sender}.',
  },
  {
    id: 'cw-prof-3',
    category: 'short',
    relationship: 'colleagues',
    language: 'en',
    text: 'Happy Holidays, {recipient}! Wishing you a peaceful, restorative break and a bright year ahead. — {sender}',
  },

  // WhatsApp & Captions
  {
    id: 'cw-cap-1',
    category: 'caption',
    relationship: 'general',
    language: 'en',
    text: 'Sleigh bells ringing, cookies baking, and hearts celebrating. Wishing everyone a blessed and Merry Christmas 2026! 🎄✨ — {sender}',
  },
  {
    id: 'cw-cap-2',
    category: 'caption',
    relationship: 'general',
    language: 'en',
    text: 'May your days be merry, your nights cozy, and your coffee peppermint-flavored. Merry Christmas to all! 🎅🎁 — {sender}',
  },
  {
    id: 'cw-cap-3',
    category: 'short',
    relationship: 'general',
    language: 'en',
    text: 'Peace on Earth, good will to all. Wishing you a blessed Merry Christmas! 🌟 — {sender}',
  },

  // Religious & Traditional
  {
    id: 'cw-rel-1',
    category: 'religious',
    relationship: 'general',
    language: 'en',
    languageName: 'English',
    text: 'May the true meaning of Christmas fill your home with divine peace, hope, and heavenly grace. Wishing you a holy and Merry Christmas, {recipient}. — {sender}',
  },
  {
    id: 'cw-rel-2',
    category: 'religious',
    relationship: 'general',
    language: 'en',
    languageName: 'English',
    text: 'Rejoice in the miracle of Christmas! May God bless you and your loved ones with abundant joy and health this holiday season. — {sender}',
  },

  // Hindi (हिन्दी)
  {
    id: 'cw-hi-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'hi',
    languageName: 'हिन्दी (Hindi)',
    text: 'क्रिसमस की हार्दिक शुभकामनाएं, {recipient}! यह पावन पर्व आपके और आपके परिवार के जीवन में सुख, शांति, प्रेम और खुशहाली लेकर आए। — {sender}',
  },
  {
    id: 'cw-hi-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'hi',
    languageName: 'हिन्दी (Hindi)',
    text: 'मेरी क्रिसमस 2026, {recipient}! प्रभु यीशु का आशीर्वाद आप पर सदैव बना रहे और आपका हर दिन नई उम्मीदों व सफलता से भर जाए। — {sender}',
  },
  {
    id: 'cw-hi-3',
    category: 'short',
    relationship: 'friends',
    language: 'hi',
    languageName: 'हिन्दी (Hindi)',
    text: 'क्रिसमस के इस खूबसूरत त्योहार पर आपके घर में खुशियों की बहार हो। हैप्पी क्रिसमस, {recipient}! — {sender}',
  },

  // Telugu (తెలుగు)
  {
    id: 'cw-te-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'te',
    languageName: 'తెలుగు (Telugu)',
    text: 'మీకు మరియు మీ కుటుంబ సభ్యులకు క్రిస్మస్ పండుగ హృదయపూర్వక శుభాకాంక్షలు, {recipient}! ఈ పవిత్ర దినం మీ జీవితంలో శాంతి, ఆనందాలను నింపాలని కోరుకుంటున్నాను. — {sender}',
  },
  {
    id: 'cw-te-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'te',
    languageName: 'తెలుగు (Telugu)',
    text: 'మేరీ క్రిస్మస్ 2026, {recipient}! యేసు ప్రభువు కృపా కటాక్షాలు మీకు ఎల్లప్పుడూ తోడుండాలని ప్రార్థిస్తున్నాను. — {sender}',
  },
  {
    id: 'cw-te-3',
    category: 'short',
    relationship: 'friends',
    language: 'te',
    languageName: 'తెలుగు (Telugu)',
    text: 'ఈ క్రిస్మస్ మీకు మరియు మీ కుటుంబానికి సరికొత్త సంతోషాన్ని ఇవ్వాలని కోరుకుంటూ... క్రిస్మస్ శుభాకాంక్షలు, {recipient}! — {sender}',
  },

  // Tamil (தமிழ்)
  {
    id: 'cw-ta-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'ta',
    languageName: 'தமிழ் (Tamil)',
    text: 'உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் என் இனிய கிறிஸ்துமஸ் நல்வாழ்த்துகள், {recipient}! இந்த புனித நாளில் அமைதியும் மகிழ்ச்சியும் உங்கள் இல்லத்தில் பொங்கட்டும். — {sender}',
  },
  {
    id: 'cw-ta-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'ta',
    languageName: 'தமிழ் (Tamil)',
    text: 'மெர்ரி கிறிஸ்மஸ் 2026, {recipient}! ஆண்டவர் இயேசுவின் ஆசீர்வாதம் உங்களுக்கு எப்போதும் கிடைக்கட்டும், நல்வாழ்வு மலரட்டும். — {sender}',
  },
  {
    id: 'cw-ta-3',
    category: 'short',
    relationship: 'friends',
    language: 'ta',
    languageName: 'தமிழ் (Tamil)',
    text: 'மகிழ்ச்சியும் அமைதியும் நிறைந்த இனிய கிறிஸ்துமஸ் திருநாள் வாழ்த்துகள், {recipient}! — {sender}',
  },

  // Kannada (ಕನ್ನಡ)
  {
    id: 'cw-kn-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'kn',
    languageName: 'ಕನ್ನಡ (Kannada)',
    text: 'ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೆ ಕ್ರಿಸ್ಮಸ್ ಹಬ್ಬದ ಹಾರ್ದಿಕ ಶುಭಾಶಯಗಳು, {recipient}! ಈ ಹಬ್ಬವು ನಿಮ್ಮ ಬಾಳಿನಲ್ಲಿ ಶಾಂತಿ, ನೆಮ್ಮದಿ ಮತ್ತು ಸಮೃದ್ಧಿ ತರಲಿ. — {sender}',
  },
  {
    id: 'cw-kn-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'kn',
    languageName: 'ಕನ್ನಡ (Kannada)',
    text: 'ಮೆರ್ರಿ ಕ್ರಿಸ್ಮಸ್ 2026, {recipient}! ಪ್ರಭು ಯೇಸುವಿನ ಕೃಪೆ ನಿಮ್ಮ ಮೇಲೆ ಸದಾ ಇರಲಿ, ನಿಮ್ಮ ಎಲ್ಲ ಕನಸುಗಳು ನನಸಾಗಲಿ. — {sender}',
  },

  // Malayalam (മലയാളം)
  {
    id: 'cw-ml-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'ml',
    languageName: 'മലയാളം (Malayalam)',
    text: 'ഹൃദയം നിറഞ്ഞ ക്രിസ്മസ് ആശംಸകൾ, {recipient}! ഈ ക്രിസ്മസ് കാലം നിങ്ങളുടെ ജീവിതത്തിൽ സന്തോഷവും സമാധാനവും ഐശ്വര്യവും കൊണ്ടുവരട്ടെ. — {sender}',
  },
  {
    id: 'cw-ml-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'ml',
    languageName: 'മലയാളം (Malayalam)',
    text: 'മേരി ക്രിസ്മസ് 2026, {recipient}! സ്നേഹവും കാരുണ്യവും നിറഞ്ഞ അനുഗ്രഹീതമായ ഒരു തിരുനാൾ ആശംസിക്കുന്നു. — {sender}',
  },

  // Spanish (Español)
  {
    id: 'cw-es-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'es',
    languageName: 'Español (Spanish)',
    text: '¡Feliz Navidad 2026, {recipient}! Que la paz, el amor y la alegría de estas fiestas llenen tu hogar y te acompañen durante todo el año nuevo. Con todo mi cariño, {sender}.',
  },
  {
    id: 'cw-es-2',
    category: 'short',
    relationship: 'friends',
    language: 'es',
    languageName: 'Español (Spanish)',
    text: '¡Te deseo una mágica y muy feliz Navidad, {recipient}! Que disfrutes momentos inolvidables junto a tu familia. ¡Un fuerte abrazo de {sender}!',
  },

  // French (Français)
  {
    id: 'cw-fr-fr1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'fr',
    languageName: 'Français (French)',
    text: 'Joyeux Noël 2026, {recipient} ! Que cette période de fêtes vous apporte douceur, sérénité et une infinité de moments chaleureux avec ceux qui vous sont chers. — {sender}',
  },
  {
    id: 'cw-fr-fr2',
    category: 'short',
    relationship: 'friends',
    language: 'fr',
    languageName: 'Français (French)',
    text: 'Passez un magnifique Noël entouré d’amour et de rires, {recipient} ! Meilleurs vœux de la part de {sender}.',
  },

  // German (Deutsch)
  {
    id: 'cw-de-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'de',
    languageName: 'Deutsch (German)',
    text: 'Frohe Weihnachten 2026, {recipient}! Möge das Fest der Liebe dir und deiner Familie Ruhe, Besinnlichkeit und wunderschöne gemeinsame Momente schenken. Herzlichst, {sender}.',
  },
  {
    id: 'cw-de-2',
    category: 'short',
    relationship: 'friends',
    language: 'de',
    languageName: 'Deutsch (German)',
    text: 'Ein gesegnetes und frohes Weihnachtsfest wünsche ich dir, {recipient}! Genieße die besinnliche Zeit. — {sender}',
  },
];

export const CHRISTMAS_WISH_LANGUAGES = [
  { code: 'all', name: 'All Languages' },
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'es', name: 'Español (Spanish)' },
  { code: 'fr', name: 'Français (French)' },
  { code: 'de', name: 'Deutsch (German)' },
];

export const NEW_YEAR_WISH_LANGUAGES = [
  { code: 'all', name: 'All Languages' },
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'es', name: 'Español (Spanish)' },
];

export const MULTILINGUAL_NEW_YEAR_WISHES: SeasonalWish[] = [
  // English
  {
    id: 'ny-en-1',
    category: 'inspirational',
    relationship: 'general',
    language: 'en',
    languageName: 'English',
    text: 'Happy New Year 2027, {recipient}! May this year bring you the courage to chase your biggest dreams, the health to enjoy every victory, and peace in every step. — {sender}',
  },
  {
    id: 'ny-en-2',
    category: 'short',
    relationship: 'general',
    language: 'en',
    languageName: 'English',
    text: 'Wishing you 365 days of happiness, laughter, and breakthrough success in 2027, {recipient}! Happy New Year! — {sender}',
  },
  {
    id: 'ny-en-3',
    category: 'funny',
    relationship: 'friends',
    language: 'en',
    languageName: 'English',
    text: 'Happy New Year 2027, {recipient}! May your resolutions last longer than your holiday leftover cookies this year! — {sender}',
  },
  {
    id: 'ny-en-4',
    category: 'romantic',
    relationship: 'partner',
    language: 'en',
    languageName: 'English',
    text: 'Stepping into 2027 with you by my side is the greatest blessing I could ever ask for. Happy New Year, my love {recipient}! Forever yours, {sender}.',
  },
  {
    id: 'ny-en-5',
    category: 'professional',
    relationship: 'colleagues',
    language: 'en',
    languageName: 'English',
    text: 'Wishing you a prosperous, innovative, and rewarding 2027, {recipient}. Thank you for your partnership and hard work. Happy New Year from {sender}!',
  },

  // Hindi (हिन्दी)
  {
    id: 'ny-hi-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'hi',
    languageName: 'हिन्दी (Hindi)',
    text: 'नया साल 2027 आपके जीवन में सुख, शांति, समृद्धि और अपार खुशियाँ लेकर आए। नव वर्ष 2027 की हार्दिक शुभकामनाएं, {recipient}! — {sender}',
  },
  {
    id: 'ny-hi-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'hi',
    languageName: 'हिन्दी (Hindi)',
    text: 'सफलता की हर मंजिल आपके कदम चूमे, 2027 का हर दिन आपके लिए नई उम्मीदें लाए। हैप्पी न्यू ईयर 2027, {recipient}! — {sender}',
  },
  {
    id: 'ny-hi-3',
    category: 'short',
    relationship: 'general',
    language: 'hi',
    languageName: 'हिन्दी (Hindi)',
    text: 'आप और आपके परिवार को नव वर्ष 2027 की ढेर सारी मंगलकामनाएं! — {sender}',
  },

  // Telugu (తెలుగు)
  {
    id: 'ny-te-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'te',
    languageName: 'తెలుగు (Telugu)',
    text: 'మీకు మరియు మీ కుటుంబ సభ్యులకు నూతన సంవత్సర శుభాకాంక్షలు 2027! ఈ కొత్త సంవత్సరం మీ జీవితంలో ఆయురారోగ్యాలు, ఆనందాలను నింపాలని కోరుకుంటున్నాను. — {sender}',
  },
  {
    id: 'ny-te-2',
    category: 'inspirational',
    relationship: 'general',
    language: 'te',
    languageName: 'తెలుగు (Telugu)',
    text: 'ఈ 2027వ సంవత్సరం మీ కలలన్నింటినీ నిజం చేసి, విజయాల బాటలో నడిపించాలని మనస్ఫూర్తిగా కోరుకుంటూ... హ్యాపీ న్యూ ఇయర్, {recipient}! — {sender}',
  },

  // Tamil (தமிழ்)
  {
    id: 'ny-ta-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'ta',
    languageName: 'தமிழ் (Tamil)',
    text: 'இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027, {recipient}! இந்த புதிய ஆண்டு உங்கள் வாழ்வில் மகிழ்ச்சியையும், நல்ல ஆரோக்கியத்தையும், வெற்றியையும் கொண்டு வரட்டும். — {sender}',
  },
  {
    id: 'ny-ta-2',
    category: 'short',
    relationship: 'general',
    language: 'ta',
    languageName: 'தமிழ் (Tamil)',
    text: 'உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் 2027 புத்தாண்டு நல்வாழ்த்துக்கள்! — {sender}',
  },

  // Kannada (ಕನ್ನಡ)
  {
    id: 'ny-kn-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'kn',
    languageName: 'ಕನ್ನಡ (Kannada)',
    text: 'ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ 2027ರ ಹೊಸ ವರ್ಷದ ಹಾರ್ದಿಕ ಶುಭಾಶಯಗಳು! ಈ ವರ್ಷ ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ ಸುಖ, ಶಾಂತಿ ಮತ್ತು ಸಮೃದ್ಧಿ ತರಲಿ. — {sender}',
  },

  // Malayalam (മലയാളം)
  {
    id: 'ny-ml-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'ml',
    languageName: 'മലയാളം (Malayalam)',
    text: 'സന്തോഷവും സമൃദ്ധിയും നിറഞ്ഞ പുതുവത്സരാശംസകൾ 2027, {recipient}! പുതിയ വർഷത്തിൽ നിങ്ങളുടെ എല്ലാ ആഗ്രഹങ്ങളും സഫലമാകട്ടെ. — {sender}',
  },

  // Marathi (मराठी)
  {
    id: 'ny-mr-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'mr',
    languageName: 'मराठी (Marathi)',
    text: 'नवीन वर्ष 2027 च्या तुम्हाला आणि तुमच्या संपूर्ण परिवाराला हार्दिक शुभेच्छा! हे वर्ष आनंदाचे आणि भरभराटीचे जावो. — {sender}',
  },

  // Bengali (বাংলা)
  {
    id: 'ny-bn-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'bn',
    languageName: 'বাংলা (Bengali)',
    text: 'নতুন বছর ২০২৭ আপনার জীবনে বয়ে আনুক অনাবিল আনন্দ, সুখ ও শান্তি। শুভ নববর্ষ ২০২৭, {recipient}! — {sender}',
  },

  // Spanish (Español)
  {
    id: 'ny-es-1',
    category: 'heartfelt',
    relationship: 'general',
    language: 'es',
    languageName: 'Español (Spanish)',
    text: '¡Feliz Año Nuevo 2027, {recipient}! Que este nuevo año te traiga salud, amor, paz y muchísimo éxito en cada uno de tus proyectos. Con cariño, {sender}.',
  },
  {
    id: 'ny-es-2',
    category: 'short',
    relationship: 'general',
    language: 'es',
    languageName: 'Español (Spanish)',
    text: '¡Por un 2027 lleno de alegría, nuevos comienzos y grandes momentos! ¡Feliz Año Nuevo! — {sender}',
  },
];

export const CHRISTMAS_GIFTS: GiftIdea[] = [
  {
    id: 'cg-1',
    title: 'Insulated Travel Coffee Tumbler',
    priceRange: '$15-$30',
    recipients: ['Secret Santa', 'Co-worker', 'Mom', 'Dad', 'Friend'],
    interests: ['Cozy & Food', 'Everyday Use'],
    description: 'Keeps coffee piping hot for 6 hours; a practical crowd-pleaser that anyone will use daily.',
  },
  {
    id: 'cg-2',
    title: 'Gourmet Hot Chocolate & Marshmallow Set',
    priceRange: '<$15',
    recipients: ['Secret Santa', 'Co-worker', 'Kids', 'Friend'],
    interests: ['Cozy & Food'],
    description: 'Rich artisanal dark chocolate flakes with vanilla marshmallows for chilly winter evenings.',
  },
  {
    id: 'cg-3',
    title: 'Portable Bluetooth Shower Speaker',
    priceRange: '$15-$30',
    recipients: ['Secret Santa', 'Friend', 'Sibling', 'Kids'],
    interests: ['Tech & Gadgets', 'Music'],
    description: 'Waterproof, compact, and delivers punchy sound for morning routines and outdoor trips.',
  },
  {
    id: 'cg-4',
    title: 'Aromatherapy Essential Oil Diffuser',
    priceRange: '$30-$75',
    recipients: ['Mom', 'Partner', 'Friend', 'Sister'],
    interests: ['Cozy & Wellness', 'Home'],
    description: 'Ultrasonic mist diffuser with warm LED ambient light to create a calming home sanctuary.',
  },
  {
    id: 'cg-5',
    title: 'Cozy Fleece Sherpa Throw Blanket',
    priceRange: '$15-$30',
    recipients: ['Mom', 'Dad', 'Grandparents', 'Partner'],
    interests: ['Cozy & Wellness', 'Home'],
    description: 'Ultra-soft plush blanket perfect for movie nights and curling up by the fireplace.',
  },
  {
    id: 'cg-6',
    title: 'Wireless Multi-Device Charging Station',
    priceRange: '$30-$75',
    recipients: ['Dad', 'Partner', 'Co-worker', 'Tech Lover'],
    interests: ['Tech & Gadgets'],
    description: 'Cleans up desk cords by wirelessly charging phone, earbuds, and smartwatch in one dock.',
  },
  {
    id: 'cg-7',
    title: 'Tabletop Board Game (Catan / Ticket to Ride)',
    priceRange: '$30-$75',
    recipients: ['Family', 'Friend', 'Kids', 'Partner'],
    interests: ['Games & Entertainment'],
    description: 'Fun, engaging strategy game that brings friends and multi-generational families together.',
  },
  {
    id: 'cg-8',
    title: 'Artisanal Candle with Wood Wick',
    priceRange: '<$15',
    recipients: ['Secret Santa', 'Co-worker', 'Teacher', 'Friend'],
    interests: ['Cozy & Home'],
    description: 'Hand-poured soy candle with pine or vanilla notes and a soothing crackling wood wick.',
  },
  {
    id: 'cg-9',
    title: 'Noise-Cancelling Wireless Headphones',
    priceRange: '$75+',
    recipients: ['Partner', 'Dad', 'Tech Lover'],
    interests: ['Tech & Gadgets', 'Travel'],
    description: 'Premium acoustic headphones for deep work, travel, and immersive music listening.',
  },
  {
    id: 'cg-10',
    title: 'Cold Brew Coffee Maker Pitcher',
    priceRange: '$15-$30',
    recipients: ['Co-worker', 'Friend', 'Coffee Lover', 'Boss'],
    interests: ['Cozy & Food'],
    description: 'Durable glass pitcher with ultra-fine stainless steel mesh for smooth homemade cold brew.',
  },
  {
    id: 'cg-11',
    title: 'Ergonomic Memory Foam Lumbar Cushion',
    priceRange: '$15-$30',
    recipients: ['Co-worker', 'Boss', 'Dad', 'Teacher'],
    interests: ['Everyday Use', 'Wellness'],
    description: 'Relieves back pressure during long desk hours; highly appreciated by colleagues and teachers.',
  },
  {
    id: 'cg-12',
    title: 'Artisanal Loose Leaf Tea Gift Tin Set',
    priceRange: '$15-$30',
    recipients: ['Teacher', 'Grandparents', 'Mom', 'Co-worker'],
    interests: ['Cozy & Food', 'Wellness'],
    description: 'Selection of calming chamomile, spiced chai, and antioxidant-rich green teas in vintage tins.',
  },
  {
    id: 'cg-13',
    title: 'Instant Print Mini Smartphone Photo Printer',
    priceRange: '$75+',
    recipients: ['Teens', 'Partner', 'Kids', 'Friend'],
    interests: ['Tech & Gadgets', 'Creative'],
    description: 'Pocket-sized printer that turns smartphone snapshots into adhesive polaroid-style keepsakes instantly.',
  },
  {
    id: 'cg-14',
    title: 'Stainless Steel Desk Cable Management Organizer',
    priceRange: '<$15',
    recipients: ['Secret Santa', 'Co-worker', 'Teens'],
    interests: ['Tech & Gadgets', 'Everyday Use'],
    description: 'Magnetic cable grips that eliminate desk clutter; neat, functional Secret Santa present under $15.',
  },
  {
    id: 'cg-15',
    title: 'Thermal Insulated Touchscreen Winter Gloves',
    priceRange: '<$15',
    recipients: ['Secret Santa', 'Friend', 'Teens', 'Dad'],
    interests: ['Everyday Use', 'Fashion'],
    description: 'Warm fleece-lined gloves with capacitive fingertips for texting in sub-zero winter temperatures.',
  },
  {
    id: 'cg-16',
    title: 'Personalized Leather Keychain & Card Holder',
    priceRange: '<$15',
    recipients: ['Secret Santa', 'Co-worker', 'Boss', 'Teacher'],
    interests: ['Fashion', 'Everyday Use'],
    description: 'Minimalist slim card sleeve and leather loop keychain with understated holiday monogramming.',
  },
  {
    id: 'cg-17',
    title: 'Kindle Paperwhite / E-Reader Protective Case',
    priceRange: '$15-$30',
    recipients: ['Mom', 'Grandparents', 'Friend', 'Teacher'],
    interests: ['Reading & Culture', 'Everyday Use'],
    description: 'Lightweight water-safe folio cover that auto wakes the reader and offers easy one-hand reading.',
  },
  {
    id: 'cg-18',
    title: 'Gourmet Olive Oil & Aged Balsamic Vinegar Set',
    priceRange: '$30-$75',
    recipients: ['Boss', 'Mom', 'Dad', 'Grandparents'],
    interests: ['Cozy & Food', 'Gourmet'],
    description: 'Single-estate cold pressed virgin olive oil paired with 12-year cask-aged Modena balsamic vinegar.',
  },
  {
    id: 'cg-19',
    title: 'Smart LED Light Strip with Music Sync',
    priceRange: '$15-$30',
    recipients: ['Teens', 'Kids', 'Friend'],
    interests: ['Tech & Gadgets', 'Creative'],
    description: 'Vibrant RGB ambient strip that pulses to Spotify beats and games; immensely popular with teenagers.',
  },
  {
    id: 'cg-20',
    title: 'Luxury Cashmere Touch Winter Scarf',
    priceRange: '$30-$75',
    recipients: ['Mom', 'Dad', 'Partner', 'Grandparents'],
    interests: ['Fashion', 'Cozy & Wellness'],
    description: 'Cloud-soft woven wrap in timeless festive plaid that adds instant warmth and sophistication.',
  },
  {
    id: 'cg-21',
    title: 'Compact Espresso & Cappuccino Pod Machine',
    priceRange: '$75+',
    recipients: ['Partner', 'Boss', 'Mom', 'Family'],
    interests: ['Cozy & Food', 'Tech & Gadgets'],
    description: 'Brew cafe-grade morning espressos in 25 seconds with 19-bar extraction and a compact footprint.',
  },
  {
    id: 'cg-22',
    title: 'Reusable Double-Wall Stainless Steel Bento Lunchbox',
    priceRange: '$30-$75',
    recipients: ['Co-worker', 'Teacher', 'Partner', 'Teens'],
    interests: ['Everyday Use', 'Wellness'],
    description: 'Leak-proof compartments keeping soups hot and salads crisp; stylish everyday meal prep essential.',
  },
];

export const CHRISTMAS_TRIVIA: PartyTriviaQuestion[] = [
  {
    id: 'ct-1',
    question: 'In the song "Twelve Days of Christmas," what is given on the 5th day?',
    options: ['Calling birds', 'Golden rings', 'Geese a-laying', 'Swans a-swimming'],
    correctIndex: 1,
    explanation: 'On the fifth day of Christmas, my true love gave to me: 5 Golden Rings!',
  },
  {
    id: 'ct-2',
    question: 'Which country started the tradition of putting up a decorated Christmas tree?',
    options: ['Germany', 'England', 'Norway', 'United States'],
    correctIndex: 0,
    explanation: 'The modern Christmas tree tradition originated in 16th-century Germany.',
  },
  {
    id: 'ct-3',
    question: 'What holiday film features the line "Keep the change, ya filthy animal"?',
    options: ['Elf', 'Home Alone', 'The Santa Clause', 'Die Hard'],
    correctIndex: 1,
    explanation: 'Kevin McCallister plays the fictional gangster film Angels with Filthy Souls in Home Alone.',
  },
  {
    id: 'ct-4',
    question: 'What is Santa Claus called in the United Kingdom and Commonwealth nations?',
    options: ['Pere Noel', 'Father Christmas', 'Sinterklaas', 'Saint Nick'],
    correctIndex: 1,
    explanation: 'Father Christmas is the traditional English name for the personification of Christmas.',
  },
  {
    id: 'ct-5',
    question: 'Which popular Christmas beverage is also known as "milk punch"?',
    options: ['Eggnog', 'Hot Buttered Rum', 'Mulled Wine', 'Cider'],
    correctIndex: 0,
    explanation: 'Eggnog historically evolved from medieval British posset made with hot milk and eggs.',
  },
  {
    id: 'ct-6',
    question: 'Which beverage company popularized the modern red-and-white look of Santa Claus in its 1930s advertisements?',
    options: ['Pepsi', 'Coca-Cola', 'Dr Pepper', 'Schweppes'],
    correctIndex: 1,
    explanation: 'Artist Haddon Sundblom created the iconic, warm-hearted Santa in red for Coca-Cola starting in 1931.',
  },
  {
    id: 'ct-7',
    question: 'Which renowned scientist was born on Christmas Day in 1642 (Julian calendar)?',
    options: ['Sir Isaac Newton', 'Galileo Galilei', 'Albert Einstein', 'Johannes Kepler'],
    correctIndex: 0,
    explanation: 'Sir Isaac Newton was born on December 25, 1642, in Woolsthorpe, England.',
  },
  {
    id: 'ct-8',
    question: 'In the classic 1983 movie "A Christmas Story", what gift does 9-year-old Ralphie Parker want most?',
    options: ['A Red Ryder BB gun', 'A Schwinn bicycle', 'An electric Lionel train', 'A walkie-talkie set'],
    correctIndex: 0,
    explanation: 'Ralphie desperately wants a Red Ryder Carbine Action 200-shot Range Model air rifle.',
  },
  {
    id: 'ct-9',
    question: 'What are the three most traditional colors associated with Christmas?',
    options: ['Red, Green & Gold', 'Silver, Blue & White', 'Purple, Orange & Black', 'Pink, Teal & Bronze'],
    correctIndex: 0,
    explanation: 'Red symbolizes the blood of Christ, green represents everlasting life, and gold represents royalty.',
  },
  {
    id: 'ct-10',
    question: 'Including Rudolph, how many reindeer pull Santa Claus’s sleigh in traditional holiday lore?',
    options: ['7', '8', '9', '12'],
    correctIndex: 2,
    explanation: 'There are 8 original reindeer (Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen) plus Rudolph (total 9).',
  },
];

export const CHRISTMAS_PARTY_PROMPTS: PartyPrompt[] = [
  // Truths
  {
    id: 'cp-t-1',
    type: 'truth',
    text: 'What is the most awkward or unwanted Christmas gift you ever received, and did you regift it?',
    familyFriendly: true,
  },
  {
    id: 'cp-t-2',
    type: 'truth',
    text: 'Have you ever secretly peeked at wrapped Christmas presents before Christmas morning?',
    familyFriendly: true,
  },
  {
    id: 'cp-t-3',
    type: 'truth',
    text: 'Which holiday song do you secretly despise even though it is played everywhere?',
    familyFriendly: true,
  },
  // Dares
  {
    id: 'cp-d-1',
    type: 'dare',
    text: 'Sing the chorus of "Jingle Bell Rock" using only your best Santa impression!',
    familyFriendly: true,
  },
  {
    id: 'cp-d-2',
    type: 'dare',
    text: 'Wrap yourself in ribbon or tinsel like a human Christmas present and pose for a photo!',
    familyFriendly: true,
  },
  {
    id: 'cp-d-3',
    type: 'dare',
    text: 'Do your best runway model walk while balancing an ornament or small box on your head!',
    familyFriendly: true,
  },
  // Charades
  {
    id: 'cp-c-1',
    type: 'charade',
    text: 'Decorating a tall Christmas tree that keeps tipping over',
    familyFriendly: true,
  },
  {
    id: 'cp-c-2',
    type: 'charade',
    text: 'Building a snowman that suddenly comes to life',
    familyFriendly: true,
  },
  {
    id: 'cp-c-3',
    type: 'charade',
    text: 'Santa getting stuck halfway down the chimney',
    familyFriendly: true,
  },
];

export const NEW_YEAR_RESOLUTIONS: Array<{ category: string; goals: string[] }> = [
  {
    category: 'Health & Fitness',
    goals: [
      'Drink 2 liters of water daily before lunch',
      'Walk 8,000 steps at least 5 days a week',
      'Cook fresh meals at home 5 nights a week',
      'Prioritize 7-8 hours of uninterrupted sleep',
      'Try a new sport or exercise routine every quarter',
      'Stretch for 10 minutes every morning',
    ],
  },
  {
    category: 'Career & Skills',
    goals: [
      'Learn a high-leverage digital tool or skill',
      'Read 1 industry or leadership book each month',
      'Speak up with an idea in every major team meeting',
      'Build a portfolio project and share it publicly',
      'Update and optimize your professional profile',
      'Seek mentorship from someone two steps ahead',
    ],
  },
  {
    category: 'Money & Savings',
    goals: [
      'Automate 15% of monthly income directly to savings',
      'Track all daily expenses for 90 days straight',
      'Cook coffee at home and cut impulse delivery meals',
      'Build a 3-month emergency safety fund',
      'Review and cancel 3 unused digital subscriptions',
      'Learn the fundamentals of index fund investing',
    ],
  },
  {
    category: 'Mental Wellness & Habits',
    goals: [
      'No smartphone screens for the first 30 minutes of the day',
      'Write down 3 things you are grateful for every evening',
      'Take a 20-minute daily nature walk without headphones',
      'Say "no" gracefully to commitments that drain energy',
      'Dedicate 2 hours every Sunday to deep offline relaxation',
      'Start a 5-minute morning meditation practice',
    ],
  },
  {
    category: 'Travel & Relationships',
    goals: [
      'Plan one weekend getaway to an unfamiliar town or park',
      'Call your parents or close family every single week',
      'Host a phone-free dinner party for close friends',
      'Send an unexpected note of appreciation to someone who helped you',
      'Take a solo day trip to explore a museum or gallery',
      'Volunteer 10 hours for a local community initiative',
    ],
  },
];

export const NEW_YEAR_TRIVIA: PartyTriviaQuestion[] = [
  {
    id: 'nyt-1',
    question: 'Where did the tradition of dropping a giant ball in Times Square begin in 1907?',
    options: ['New York City', 'Chicago', 'Boston', 'Philadelphia'],
    correctIndex: 0,
    explanation: 'Times Square in New York City hosted the very first New Year’s Eve ball drop on Dec 31, 1907.',
  },
  {
    id: 'nyt-2',
    question: 'Which Spanish tradition involves eating 12 of this fruit at midnight for good luck?',
    options: ['Grapes', 'Strawberries', 'Olives', 'Cherries'],
    correctIndex: 0,
    explanation: 'Las doce uvas de la suerte (the 12 grapes of luck) are eaten one by one at each stroke of midnight in Spain.',
  },
  {
    id: 'nyt-3',
    question: 'What Scottish song is traditionally sung at midnight to bid farewell to the old year?',
    options: ['Danny Boy', 'Auld Lang Syne', 'Loch Lomond', 'Greensleeves'],
    correctIndex: 1,
    explanation: 'Auld Lang Syne, based on a poem by Robert Burns, translates roughly to "for old times\' sake."',
  },
  {
    id: 'nyt-4',
    question: 'Which island nation is always among the first populated places in the world to ring in the New Year?',
    options: ['Kiribati', 'Hawaii', 'Iceland', 'Madagascar'],
    correctIndex: 0,
    explanation: 'Kiritimati (Christmas Island) in Kiribati sits in the UTC+14 timezone, welcoming the New Year first.',
  },
  {
    id: 'nyt-5',
    question: 'What is the most common New Year’s resolution made worldwide?',
    options: ['Exercising more & improving fitness', 'Learning a language', 'Quitting video games', 'Changing jobs'],
    correctIndex: 0,
    explanation: 'Surveys consistently show physical fitness and healthy eating are the world’s top New Year resolutions.',
  },
  {
    id: 'nyt-6',
    question: 'In Italy, what color clothing or undergarment is traditionally worn on New Year’s Eve for good luck and prosperity?',
    options: ['Red', 'Yellow / Gold', 'Green', 'Pure White'],
    correctIndex: 0,
    explanation: 'Wearing red underwear on San Silvestro (New Year’s Eve) is a cherished Italian tradition to invite love and fortune.',
  },
  {
    id: 'nyt-7',
    question: 'In Japanese Buddhist temples, how many times does the temple bell ring on New Year’s Eve (Joya no Kane)?',
    options: ['12 times', '108 times', '100 times', '365 times'],
    correctIndex: 1,
    explanation: 'The bell strikes 108 times, symbolizing cleansing the 108 earthly temptations and worldly desires (bonnō).',
  },
  {
    id: 'nyt-8',
    question: 'Which Roman deity with two faces (one looking backward, one forward) is the month of January named after?',
    options: ['Janus', 'Jupiter', 'Mercury', 'Apollo'],
    correctIndex: 0,
    explanation: 'Janus is the ancient Roman god of beginnings, gates, transitions, time, duality, and doorways.',
  },
  {
    id: 'nyt-9',
    question: 'In Denmark, what peculiar friendly tradition is practiced on front doors on New Year’s Eve to symbolize affection and luck?',
    options: ['Smashing old dishes and plates', 'Sprinkling salt', 'Tying red ribbons', 'Leaving warm bread'],
    correctIndex: 0,
    explanation: 'Danes save old crockery throughout the year to shatter them on neighbors’ and friends’ doorsteps for good fortune.',
  },
  {
    id: 'nyt-10',
    question: 'What spherical object drops at midnight in Times Square, New York City, covered in Waterford Crystal panels?',
    options: ['The Times Square New Year’s Eve Ball', 'The Golden Apple', 'The Liberty Bell', 'The Midnight Compass'],
    correctIndex: 0,
    explanation: 'The 12-foot geodesic sphere weighing nearly 12,000 pounds descends 77 feet atop One Times Square at midnight.',
  },
];

export const NEW_YEAR_PARTY_PROMPTS: PartyPrompt[] = [
  // Truths
  {
    id: 'nyp-t-1',
    type: 'truth',
    text: 'What was your single proudest achievement or happiest memory from the past year?',
    familyFriendly: true,
  },
  {
    id: 'nyp-t-2',
    type: 'truth',
    text: 'Which New Year’s resolution from last year did you abandon first, and why?',
    familyFriendly: true,
  },
  {
    id: 'nyp-t-3',
    type: 'truth',
    text: 'If you could erase one embarrassing moment from the past year, what would it be?',
    familyFriendly: true,
  },
  // Dares
  {
    id: 'nyp-d-1',
    type: 'dare',
    text: 'Deliver a dramatic 30-second Academy Award acceptance speech thanking your friends for surviving the past year!',
    familyFriendly: true,
  },
  {
    id: 'nyp-d-2',
    type: 'dare',
    text: 'Propose a ridiculous, funny toast to the person sitting on your right for 2027!',
    familyFriendly: true,
  },
  {
    id: 'nyp-d-3',
    type: 'dare',
    text: 'Perform the countdown from 10 to 1 in your best dramatic slow-motion movie voice!',
    familyFriendly: true,
  },
  // Challenges
  {
    id: 'nyp-ch-1',
    type: 'challenge',
    text: 'Name 10 songs with the word "Time", "Year", or "Midnight" in 45 seconds without checking your phone!',
    familyFriendly: true,
  },
  {
    id: 'nyp-ch-2',
    type: 'challenge',
    text: 'Balance a cup or festive party horn on your head while walking in a full circle around the room!',
    familyFriendly: true,
  },
];
