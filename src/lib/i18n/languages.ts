export type LanguageDirection = 'ltr' | 'rtl';

export interface SiteLanguage {
  code:
    | 'en'
    | 'ru'
    | 'es'
    | 'fr'
    | 'de'
    | 'pt'
    | 'it'
    | 'ar'
    | 'ur'
    | 'zh'
    | 'ja'
    | 'ko'
    | 'hi'
    | 'te'
    | 'ta'
    | 'kn'
    | 'ml'
    | 'mr'
    | 'bn'
    | 'gu'
    | 'tr'
    | 'id';
  label: string;
  nativeLabel: string;
  dir: LanguageDirection;
}

export const SITE_LANGUAGES: SiteLanguage[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', dir: 'ltr' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', dir: 'ltr' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', dir: 'ltr' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', dir: 'rtl' },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', dir: 'ltr' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', dir: 'ltr' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', dir: 'ltr' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', dir: 'ltr' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', dir: 'ltr' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', dir: 'ltr' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', dir: 'ltr' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', dir: 'ltr' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', dir: 'ltr' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', dir: 'ltr' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe', dir: 'ltr' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', dir: 'ltr' },
];

export type SiteLanguageCode = SiteLanguage['code'];

export function normalizeLanguageCode(raw: string | null | undefined): SiteLanguageCode {
  const val = String(raw || '').toLowerCase().trim();
  const found = SITE_LANGUAGES.find((l) => l.code === val);
  return found ? found.code : 'en';
}

export function getLanguageMeta(code: SiteLanguageCode): SiteLanguage {
  return SITE_LANGUAGES.find((l) => l.code === code) || SITE_LANGUAGES[0];
}
