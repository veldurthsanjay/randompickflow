import { useState, useEffect, useRef } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import {
  NEW_YEAR_TRIVIA,
  NEW_YEAR_PARTY_PROMPTS,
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

type GameMode = 'trivia' | 'truth-dare' | 'challenges' | 'wheel';

const NYE_WHEEL_OPTIONS = [
  'Deliver a 30-second dramatic toast to 2027!',
  'Pick the next song for the party playlist!',
  'Share your single funniest memory from last year!',
  'Do a dramatic slow-motion countdown dance!',
  'Make a prediction for what will happen in 2027!',
  'Compliment the person sitting directly opposite you!',
  'Show everyone the most recent photo on your camera roll!',
  'Propose an imaginary law you would pass in 2027!',
];

export function NewYearPartyGamesPage() {
  const tool = getSeasonalToolByPath('/new-year-party-games')!;
  const [activeMode, setActiveMode] = useState<GameMode>('trivia');

  // Trivia state
  const [triviaIdx, setTriviaIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaAnswered, setTriviaAnswered] = useState(0);

  // Truth & Dare state
  const [promptFilter, setPromptFilter] = useState<'all' | 'truth' | 'dare'>('all');
  const [currentPrompt, setCurrentPrompt] = useState<PartyPrompt>(NEW_YEAR_PARTY_PROMPTS[0]);

  // Challenges state
  const challenges = NEW_YEAR_PARTY_PROMPTS.filter((p) => p.type === 'challenge');
  const [currentChallenge, setCurrentChallenge] = useState(challenges[0]);
  const [timerSeconds, setTimerSeconds] = useState(45);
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

  // Challenge timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerRunning) {
      setTimerRunning(false);
      confetti({
        particleCount: 25,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  const currentTrivia: PartyTriviaQuestion =
    NEW_YEAR_TRIVIA[triviaIdx % NEW_YEAR_TRIVIA.length];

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
        colors: ['#F59E0B', '#8B5CF6', '#FFFFFF'],
      });
    } else {
      soundEngine.playTick(0.2);
    }
  };

  const handleNextTrivia = () => {
    setSelectedOpt(null);
    setTriviaIdx((prev) => (prev + 1) % NEW_YEAR_TRIVIA.length);
    soundEngine.unlock();
    soundEngine.playTick(0.5);
  };

  const handleDrawPrompt = () => {
    const pool = NEW_YEAR_PARTY_PROMPTS.filter(
      (p) => promptFilter === 'all' || p.type === promptFilter
    );
    const item = pool[Math.floor(Math.random() * pool.length)];
    setCurrentPrompt(item);
    soundEngine.unlock();
    soundEngine.playCardFlip();
  };

  const handleNextChallenge = () => {
    const next = challenges[Math.floor(Math.random() * challenges.length)];
    setCurrentChallenge(next);
    setTimerSeconds(45);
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
      const temp = NYE_WHEEL_OPTIONS[Math.floor(Math.random() * NYE_WHEEL_OPTIONS.length)];
      setWheelSelection(temp);
      soundEngine.playTick(0.7);
      counter++;
      if (counter > 15) {
        if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
        spinIntervalRef.current = null;
        const finalPick =
          NYE_WHEEL_OPTIONS[Math.floor(Math.random() * NYE_WHEEL_OPTIONS.length)];
        setWheelSelection(finalPick);
        setIsSpinning(false);
        soundEngine.playSuccess();
        confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#F59E0B', '#8B5CF6', '#38BDF8'],
        });
        trackEvent('party_game_started', {
          game_mode: 'nye_wheel',
          tool_type: 'new_year_games',
        });
      }
    }, 100);
  };

  const handleResetGame = () => {
    setTriviaIdx(0);
    setSelectedOpt(null);
    setTriviaScore(0);
    setTriviaAnswered(0);
    setTimerSeconds(45);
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
          { name: 'Happy New Year 2027', path: '/happy-new-year-2027' },
          { name: 'New Year Party Games 2027', path: tool.path },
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
              Ring in 2027 with Year-in-Review trivia, NYE truth or dare, minute challenges, and party dare wheel.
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

        {/* Mode Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-3">
          {[
            { id: 'trivia', label: 'NYE Trivia', icon: HelpCircle },
            { id: 'truth-dare', label: 'Reflection & Dares', icon: Flame },
            { id: 'challenges', label: 'Minute Challenges', icon: Clock },
            { id: 'wheel', label: 'Party Wheel', icon: Sparkles },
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

        {/* Game Container */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm min-h-[420px] flex flex-col justify-between">
          {/* Mode 1: Trivia */}
          {activeMode === 'trivia' && (
            <div className="max-w-2xl mx-auto w-full space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Question {(triviaIdx % NEW_YEAR_TRIVIA.length) + 1} of {NEW_YEAR_TRIVIA.length}
                </span>
                <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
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
                    'border-slate-200 dark:border-slate-700 hover:border-amber-400 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200';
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

              <div className="p-8 rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-50/50 via-white to-violet-50/30 dark:from-amber-950/20 dark:via-slate-900 dark:to-violet-950/20 shadow-sm min-h-[200px] flex flex-col justify-center items-center space-y-3">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                    currentPrompt.type === 'dare'
                      ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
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

          {/* Mode 3: Minute Challenges */}
          {activeMode === 'challenges' && (
            <div className="max-w-xl mx-auto w-full text-center space-y-6">
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Complete this party challenge before time runs out:
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
                  {currentChallenge.text}
                </h3>
              </div>

              {/* Timer */}
              <div className="flex flex-col items-center justify-center space-y-3">
                <div
                  className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-inner ${
                    timerSeconds <= 10 && timerRunning
                      ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-600 animate-pulse'
                      : 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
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
                      setTimerSeconds(45);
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
                  onClick={handleNextChallenge}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Next Challenge</span>
                </button>
              </div>
            </div>
          )}

          {/* Mode 4: Party Wheel */}
          {activeMode === 'wheel' && (
            <div className="max-w-xl mx-auto w-full text-center space-y-6">
              <div className="p-8 rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/40 via-white to-slate-50 dark:from-violet-950/20 dark:via-slate-900 dark:to-slate-950 shadow-sm min-h-[220px] flex flex-col justify-center items-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-xs font-semibold">
                  2027 NYE Party Wheel
                </span>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 max-w-md">
                  {wheelSelection || 'Spin for a New Year dare, toast, or dance challenge!'}
                </p>
              </div>

              <button
                type="button"
                disabled={isSpinning}
                onClick={handleSpinWheel}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-violet-600 text-white font-semibold text-sm sm:text-base hover:bg-violet-700 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSpinning ? 'Spinning...' : 'Spin NYE Party Wheel'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
