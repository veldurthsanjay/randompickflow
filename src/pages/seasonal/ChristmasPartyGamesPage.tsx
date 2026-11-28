import { useState, useEffect, useRef } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import {
  CHRISTMAS_TRIVIA,
  CHRISTMAS_PARTY_PROMPTS,
  PartyTriviaQuestion,
  PartyPrompt,
} from '../../config/seasonalContent';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import {
  Sparkles,
  HelpCircle,
  Flame,
  Clock,
  Shuffle,
  RotateCcw,
  Trophy,
  Check,
  X,
  Play,
  Pause,
  PartyPopper,
} from 'lucide-react';
import confetti from 'canvas-confetti';

type GameMode = 'trivia' | 'truth-dare' | 'charades' | 'challenges' | 'wheel';

const WHEEL_OPTIONS = [
  'Sing 30s of your favorite holiday carol!',
  'Propose a holiday toast to the host!',
  'Tell your funniest Christmas memory!',
  'Pick a song for everyone to dance to!',
  'Show off your best Santa laugh (Ho Ho Ho)!',
  'Pass the dare to the person on your left!',
  'Name 5 Christmas movies in 15 seconds!',
  'Invent a new holiday tradition right now!',
];

export function ChristmasPartyGamesPage() {
  const tool = getSeasonalToolByPath('/christmas-party-games')!;
  const [activeMode, setActiveMode] = useState<GameMode>('trivia');

  // Trivia state
  const [triviaIdx, setTriviaIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaAnswered, setTriviaAnswered] = useState(0);

  // Truth & Dare state
  const [promptFilter, setPromptFilter] = useState<'all' | 'truth' | 'dare'>('all');
  const [currentPrompt, setCurrentPrompt] = useState<PartyPrompt>(CHRISTMAS_PARTY_PROMPTS[0]);

  // Charades state
  const charadePrompts = CHRISTMAS_PARTY_PROMPTS.filter((p) => p.type === 'charade');
  const [currentCharade, setCurrentCharade] = useState(charadePrompts[0]);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Party Wheel state
  const [wheelSelection, setWheelSelection] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
    };
  }, []);

  // Charades timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerRunning) {
      setTimerRunning(false);
      confetti({
        particleCount: 20,
        spread: 50,
        origin: { y: 0.6 },
      });
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  const currentTrivia: PartyTriviaQuestion =
    CHRISTMAS_TRIVIA[triviaIdx % CHRISTMAS_TRIVIA.length];

  const handleTriviaAnswer = (index: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(index);
    setTriviaAnswered((prev) => prev + 1);
    soundEngine.unlock();
    if (index === currentTrivia.correctIndex) {
      setTriviaScore((prev) => prev + 1);
      soundEngine.playWin();
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#16A34A', '#F59E0B', '#FFFFFF'],
      });
    } else {
      soundEngine.playTick(0.2);
    }
  };

  const handleNextTrivia = () => {
    setSelectedOpt(null);
    setTriviaIdx((prev) => (prev + 1) % CHRISTMAS_TRIVIA.length);
    soundEngine.unlock();
    soundEngine.playTick(0.5);
  };

  const handleDrawPrompt = () => {
    const pool = CHRISTMAS_PARTY_PROMPTS.filter(
      (p) => promptFilter === 'all' || p.type === promptFilter
    );
    const item = pool[Math.floor(Math.random() * pool.length)];
    setCurrentPrompt(item);
    soundEngine.unlock();
    soundEngine.playCardFlip();
  };

  const handleNextCharade = () => {
    const next = charadePrompts[Math.floor(Math.random() * charadePrompts.length)];
    setCurrentCharade(next);
    setTimerSeconds(60);
    setTimerRunning(false);
    soundEngine.unlock();
    soundEngine.playCardFlip();
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWheelSelection(null);
    soundEngine.unlock();

    let counter = 0;
    if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
    spinIntervalRef.current = setInterval(() => {
      const temp = WHEEL_OPTIONS[Math.floor(Math.random() * WHEEL_OPTIONS.length)];
      setWheelSelection(temp);
      soundEngine.playTick(0.7);
      counter++;
      if (counter > 15) {
        if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
        spinIntervalRef.current = null;
        const finalPick = WHEEL_OPTIONS[Math.floor(Math.random() * WHEEL_OPTIONS.length)];
        setWheelSelection(finalPick);
        setIsSpinning(false);
        soundEngine.playSuccess();
        confetti({
          particleCount: 45,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#DC2626', '#16A34A', '#F59E0B'],
        });
        trackEvent('party_game_started', {
          game_mode: 'party_wheel',
          tool_type: 'christmas_games',
        });
      }
    }, 100);
  };

  const handleResetGame = () => {
    setTriviaIdx(0);
    setSelectedOpt(null);
    setTriviaScore(0);
    setTriviaAnswered(0);
    setTimerSeconds(60);
    setTimerRunning(false);
    setWheelSelection(null);
    soundEngine.unlock();
    soundEngine.playSuccess();
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
          { name: 'Christmas 2026', path: '/christmas-2026' },
          { name: 'Christmas Party Games', path: tool.path },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Holiday trivia with live scoring, festive truth or dare, charades with a timer, and party dare wheel.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetGame}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Game Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-3">
          {[
            { id: 'trivia', label: 'Holiday Trivia', icon: HelpCircle },
            { id: 'truth-dare', label: 'Truth or Dare', icon: Flame },
            { id: 'charades', label: 'Christmas Charades', icon: Clock },
            { id: 'wheel', label: 'Christmas Party Wheel', icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMode(tab.id as GameMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                  isActive
                    ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Game Area Container */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm min-h-[420px] flex flex-col justify-between">
          {/* Mode 1: Holiday Trivia */}
          {activeMode === 'trivia' && (
            <div className="max-w-2xl mx-auto w-full space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Question {(triviaIdx % CHRISTMAS_TRIVIA.length) + 1} of {CHRISTMAS_TRIVIA.length}
                </span>
                <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                  <Trophy className="w-3.5 h-3.5" />
                  Score: {triviaScore} / {triviaAnswered}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                {currentTrivia.question}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentTrivia.options.map((option, idx) => {
                  let btnStyle =
                    'border-slate-200 dark:border-slate-700 hover:border-red-400 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200';
                  if (selectedOpt !== null) {
                    if (idx === currentTrivia.correctIndex) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-bold';
                    } else if (idx === selectedOpt) {
                      btnStyle =
                        'border-red-500 bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-200';
                    } else {
                      btnStyle = 'opacity-50 border-slate-200 dark:border-slate-800';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => handleTriviaAnswer(idx)}
                      className={`p-3.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {selectedOpt !== null && idx === currentTrivia.correctIndex && (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {selectedOpt !== null &&
                        idx === selectedOpt &&
                        idx !== currentTrivia.correctIndex && (
                          <X className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {selectedOpt === currentTrivia.correctIndex
                      ? '✨ Correct!'
                      : '❌ Not quite!'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    {currentTrivia.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextTrivia}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 transition-colors cursor-pointer shadow-xs"
                  >
                    <span>Next Trivia Question</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mode 2: Truth or Dare */}
          {activeMode === 'truth-dare' && (
            <div className="max-w-xl mx-auto w-full text-center space-y-6">
              <div className="flex items-center justify-center gap-2">
                {(['all', 'truth', 'dare'] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setPromptFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-all cursor-pointer ${
                      promptFilter === filter
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-violet-400'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="p-8 rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/40 via-white to-slate-50 dark:from-violet-950/20 dark:via-slate-900 dark:to-slate-950 shadow-sm min-h-[200px] flex flex-col justify-center items-center space-y-3">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    currentPrompt.type === 'dare'
                      ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {currentPrompt.type}
                </span>
                <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 max-w-md">
                  "{currentPrompt.text}"
                </p>
              </div>

              <button
                type="button"
                onClick={handleDrawPrompt}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 text-white font-semibold text-xs sm:text-sm hover:bg-violet-700 shadow-sm transition-all cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Draw Next Card</span>
              </button>
            </div>
          )}

          {/* Mode 3: Christmas Charades with Timer */}
          {activeMode === 'charades' && (
            <div className="max-w-xl mx-auto w-full text-center space-y-6">
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Act out this holiday prompt without speaking:
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
                  {currentCharade.text}
                </h3>
              </div>

              {/* Timer Display */}
              <div className="flex flex-col items-center justify-center space-y-3">
                <div
                  className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-inner ${
                    timerSeconds <= 10 && timerRunning
                      ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-600 animate-pulse'
                      : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  <span className="font-mono text-3xl font-black">
                    {timerSeconds}s
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-all cursor-pointer"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds(60);
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleNextCharade}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Next Charade Word</span>
                </button>
              </div>
            </div>
          )}

          {/* Mode 4: Christmas Party Wheel */}
          {activeMode === 'wheel' && (
            <div className="max-w-xl mx-auto w-full text-center space-y-6">
              <div className="p-8 rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/40 via-white to-slate-50 dark:from-violet-950/20 dark:via-slate-900 dark:to-slate-950 shadow-sm min-h-[220px] flex flex-col justify-center items-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-xs font-semibold">
                  Party Wheel Spin
                </span>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 max-w-md">
                  {wheelSelection || 'Press Spin to draw a holiday dare or toast!'}
                </p>
              </div>

              <button
                type="button"
                disabled={isSpinning}
                onClick={handleSpinWheel}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-violet-600 text-white font-semibold text-sm sm:text-base hover:bg-violet-700 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSpinning ? 'Spinning...' : 'Spin Party Wheel'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
