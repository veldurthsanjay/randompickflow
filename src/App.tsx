import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ConsentBanner } from './components/layout/ConsentBanner';
import { ConsentModal } from './components/layout/ConsentModal';
import { AdProvider } from './components/ads/AdProvider';
import { useWheelStore } from './stores/useWheelStore';
import { useAppStore } from './stores/useAppStore';
import { applySiteLanguage } from './lib/i18n/domTranslator';
import { normalizeLanguageCode } from './lib/i18n/languages';
import { trackPageView } from './lib/analytics/tracker';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Route-based code splitting for fast initial homepage LCP
const RandomNamePickerPage = lazy(() =>
  import('./pages/RandomNamePickerPage').then((m) => ({ default: m.RandomNamePickerPage }))
);
const TeamGeneratorPage = lazy(() =>
  import('./pages/TeamGeneratorPage').then((m) => ({ default: m.TeamGeneratorPage }))
);
const NumberGeneratorPage = lazy(() =>
  import('./pages/NumberGeneratorPage').then((m) => ({ default: m.NumberGeneratorPage }))
);
const YesNoWheelPage = lazy(() =>
  import('./pages/YesNoWheelPage').then((m) => ({ default: m.YesNoWheelPage }))
);
const GiveawayPickerPage = lazy(() =>
  import('./pages/GiveawayPickerPage').then((m) => ({ default: m.GiveawayPickerPage }))
);
const ImagePickerPage = lazy(() =>
  import('./pages/ImagePickerPage').then((m) => ({ default: m.ImagePickerPage }))
);
const ClassroomPickerPage = lazy(() =>
  import('./pages/ClassroomPickerPage').then((m) => ({ default: m.ClassroomPickerPage }))
);
const CoinFlipPage = lazy(() =>
  import('./pages/CoinFlipPage').then((m) => ({ default: m.CoinFlipPage }))
);
const DiceRollerPage = lazy(() =>
  import('./pages/DiceRollerPage').then((m) => ({ default: m.DiceRollerPage }))
);
const LetterGeneratorPage = lazy(() =>
  import('./pages/LetterGeneratorPage').then((m) => ({ default: m.LetterGeneratorPage }))
);
const ColorPickerPage = lazy(() =>
  import('./pages/ColorPickerPage').then((m) => ({ default: m.ColorPickerPage }))
);
const DateGeneratorPage = lazy(() =>
  import('./pages/DateGeneratorPage').then((m) => ({ default: m.DateGeneratorPage }))
);
const PickFlowPage = lazy(() =>
  import('./pages/PickFlowPage').then((m) => ({ default: m.PickFlowPage }))
);
const TemplatesPage = lazy(() =>
  import('./pages/TemplatesPage').then((m) => ({ default: m.TemplatesPage }))
);
const SavedWheelsPage = lazy(() =>
  import('./pages/SavedWheelsPage').then((m) => ({ default: m.SavedWheelsPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfServicePage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsOfServicePage }))
);
const CookiePolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.CookiePolicyPage }))
);
const AboutPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.ContactPage }))
);
const WheelOfNamesAlternativePage = lazy(() =>
  import('./pages/WheelOfNamesAlternativePage').then((m) => ({ default: m.WheelOfNamesAlternativePage }))
);
const EmbedToolPage = lazy(() =>
  import('./pages/EmbedToolPage').then((m) => ({ default: m.EmbedToolPage }))
);

// Route-based code splitting for Seasonal Tools
const SeasonalToolsHubPage = lazy(() =>
  import('./pages/seasonal/SeasonalToolsHubPage').then((m) => ({ default: m.SeasonalToolsHubPage }))
);
const ChristmasHubPage = lazy(() =>
  import('./pages/seasonal/ChristmasHubPage').then((m) => ({ default: m.ChristmasHubPage }))
);
const SecretSantaPage = lazy(() =>
  import('./pages/seasonal/SecretSantaPage').then((m) => ({ default: m.SecretSantaPage }))
);
const ChristmasWishesPage = lazy(() =>
  import('./pages/seasonal/ChristmasWishesPage').then((m) => ({ default: m.ChristmasWishesPage }))
);
const ChristmasGreetingCardPage = lazy(() =>
  import('./pages/seasonal/ChristmasGreetingCardPage').then((m) => ({ default: m.ChristmasGreetingCardPage }))
);
const ChristmasCountdownPage = lazy(() =>
  import('./pages/seasonal/ChristmasCountdownPage').then((m) => ({ default: m.ChristmasCountdownPage }))
);
const ChristmasGiftPickerPage = lazy(() =>
  import('./pages/seasonal/ChristmasGiftPickerPage').then((m) => ({ default: m.ChristmasGiftPickerPage }))
);
const ChristmasPartyGamesPage = lazy(() =>
  import('./pages/seasonal/ChristmasPartyGamesPage').then((m) => ({ default: m.ChristmasPartyGamesPage }))
);
const NewYearHubPage = lazy(() =>
  import('./pages/seasonal/NewYearHubPage').then((m) => ({ default: m.NewYearHubPage }))
);
const NewYearWishesPage = lazy(() =>
  import('./pages/seasonal/NewYearWishesPage').then((m) => ({ default: m.NewYearWishesPage }))
);
const NewYearWishesWithNamePage = lazy(() =>
  import('./pages/seasonal/NewYearWishesWithNamePage').then((m) => ({ default: m.NewYearWishesWithNamePage }))
);
const NewYearPhotoMakerPage = lazy(() =>
  import('./pages/seasonal/NewYearPhotoMakerPage').then((m) => ({ default: m.NewYearPhotoMakerPage }))
);
const NewYearCountdownPage = lazy(() =>
  import('./pages/seasonal/NewYearCountdownPage').then((m) => ({ default: m.NewYearCountdownPage }))
);
const NewYearResolutionWheelPage = lazy(() =>
  import('./pages/seasonal/NewYearResolutionWheelPage').then((m) => ({ default: m.NewYearResolutionWheelPage }))
);
const NewYearPartyGamesPage = lazy(() =>
  import('./pages/seasonal/NewYearPartyGamesPage').then((m) => ({ default: m.NewYearPartyGamesPage }))
);

function ScrollToTop() {
  const { pathname, key } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, key]);
  return null;
}

function RoutePageViewTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Schedule on microtask/next tick so child route's SeoHead has updated document.title
    const timer = window.setTimeout(() => {
      trackPageView(pathname, document.title);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8">
      <div className="h-8 w-56 rounded-lg bg-slate-200/70 dark:bg-slate-800 animate-pulse mb-5" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-[440px] rounded-2xl bg-slate-200/60 dark:bg-slate-800/70 animate-pulse" />
        <div className="lg:col-span-5 h-[440px] rounded-2xl bg-slate-200/60 dark:bg-slate-800/70 animate-pulse" />
      </div>
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isEmbed = pathname.startsWith('/embed/');
  const preferredLanguage = useAppStore((s) => s.preferredLanguage);

  useEffect(() => {
    void applySiteLanguage(normalizeLanguageCode(preferredLanguage));
  }, [preferredLanguage, pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#0F172A] dark:text-slate-100">
      {!isEmbed && <Header />}
      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/random-name-picker" element={<RandomNamePickerPage />} />
            <Route path="/random-team-generator" element={<TeamGeneratorPage />} />
            <Route path="/random-number-generator" element={<NumberGeneratorPage />} />
            <Route path="/yes-or-no-wheel" element={<YesNoWheelPage />} />
            <Route path="/giveaway-picker" element={<GiveawayPickerPage />} />
            <Route path="/random-image-picker" element={<ImagePickerPage />} />
            <Route path="/classroom-picker" element={<ClassroomPickerPage />} />
            <Route path="/coin-flip" element={<CoinFlipPage />} />
            <Route path="/dice-roller" element={<DiceRollerPage />} />
            <Route path="/random-letter-generator" element={<LetterGeneratorPage />} />
            <Route path="/random-color-picker" element={<ColorPickerPage />} />
            <Route path="/random-date-generator" element={<DateGeneratorPage />} />
            <Route path="/pickflow" element={<PickFlowPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/saved-wheels" element={<SavedWheelsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/wheel-of-names-alternative" element={<WheelOfNamesAlternativePage />} />
            <Route path="/embed/:slug" element={<EmbedToolPage />} />
            {/* Seasonal Tools Routes */}
            <Route path="/seasonal-tools" element={<SeasonalToolsHubPage />} />
            <Route path="/christmas-2026" element={<ChristmasHubPage />} />
            <Route path="/secret-santa-generator" element={<SecretSantaPage />} />
            <Route path="/christmas-wishes-generator" element={<ChristmasWishesPage />} />
            <Route path="/christmas-greeting-card-maker" element={<ChristmasGreetingCardPage />} />
            <Route path="/christmas-countdown" element={<ChristmasCountdownPage />} />
            <Route path="/christmas-gift-picker" element={<ChristmasGiftPickerPage />} />
            <Route path="/christmas-party-games" element={<ChristmasPartyGamesPage />} />
            <Route path="/happy-new-year-2027" element={<NewYearHubPage />} />
            <Route path="/new-year-wishes-generator" element={<NewYearWishesPage />} />
            <Route path="/new-year-wishes-with-name" element={<NewYearWishesWithNamePage />} />
            <Route path="/new-year-photo-maker" element={<NewYearPhotoMakerPage />} />
            <Route path="/new-year-countdown" element={<NewYearCountdownPage />} />
            <Route path="/new-year-resolution-wheel" element={<NewYearResolutionWheelPage />} />
            <Route path="/new-year-party-games" element={<NewYearPartyGamesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {!isEmbed && <Footer />}
      {!isEmbed && <ConsentBanner />}
      {!isEmbed && <ConsentModal />}
    </div>
  );
}

export default function App() {
  const hydrate = useWheelStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      <AdProvider>
        <ScrollToTop />
        <RoutePageViewTracker />
        <AppShell />
      </AdProvider>
    </BrowserRouter>
  );
}
