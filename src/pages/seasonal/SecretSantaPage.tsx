import { useState, useMemo } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import { copyToClipboard } from '../../lib/export/exporter';
import {
  Gift,
  Shuffle,
  Users,
  Eye,
  EyeOff,
  Copy,
  Download,
  RotateCcw,
  Plus,
  Trash2,
  AlertCircle,
  Check,
  DollarSign,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface MatchAssignment {
  giver: string;
  receiver: string;
}

export function SecretSantaPage() {
  const tool = getSeasonalToolByPath('/secret-santa-generator')!;
  const [namesText, setNamesText] = useState('Alice\nBob\nCharlie\nDiana\nEthan\nFiona');
  const [budget, setBudget] = useState('$25');
  const [exclusions, setExclusions] = useState<Array<{ from: string; cannotDraw: string }>>([]);
  const [assignments, setAssignments] = useState<MatchAssignment[] | null>(null);
  const [revealedIdx, setRevealedIdx] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const participants = useMemo(() => {
    return Array.from(
      new Set(
        namesText
          .split(/[\n,]+/)
          .map((n) => n.trim())
          .filter((n) => n.length > 0)
      )
    );
  }, [namesText]);

  const addExclusion = () => {
    if (participants.length < 2) return;
    setExclusions((prev) => [
      ...prev,
      { from: participants[0], cannotDraw: participants[1] },
    ]);
  };

  const removeExclusion = (index: number) => {
    setExclusions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateExclusion = (
    index: number,
    field: 'from' | 'cannotDraw',
    value: string
  ) => {
    setExclusions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleDraw = () => {
    setErrorMsg(null);
    setRevealedIdx(null);

    if (participants.length < 3) {
      setErrorMsg('Please enter at least 3 unique participants to run Secret Santa.');
      return;
    }

    // Build exclusion lookup
    const exclusionMap = new Map<string, Set<string>>();
    for (const p of participants) {
      exclusionMap.set(p, new Set([p])); // cannot draw oneself
    }
    for (const ex of exclusions) {
      if (exclusionMap.has(ex.from)) {
        exclusionMap.get(ex.from)!.add(ex.cannotDraw);
      }
    }

    // Attempt random derangement with exclusion backtracking (up to 1,000 attempts)
    let solved = false;
    let finalMatches: MatchAssignment[] = [];

    for (let attempt = 0; attempt < 1000; attempt++) {
      const receivers = [...participants];
      // Fisher-Yates shuffle
      for (let i = receivers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
      }

      let valid = true;
      for (let i = 0; i < participants.length; i++) {
        const giver = participants[i];
        const receiver = receivers[i];
        if (exclusionMap.get(giver)?.has(receiver)) {
          valid = false;
          break;
        }
      }

      if (valid) {
        finalMatches = participants.map((giver, idx) => ({
          giver,
          receiver: receivers[idx],
        }));
        solved = true;
        break;
      }
    }

    if (!solved) {
      setErrorMsg(
        'Could not find a valid Secret Santa match with the given exclusion rules. Try removing some exclusions or adding more participants.'
      );
      return;
    }

    setAssignments(finalMatches);
    soundEngine.unlock();
    soundEngine.playSuccess();
    trackEvent('secret_santa_generated', {
      entry_count: participants.length,
      tool_type: 'secret_santa',
    });

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#DC2626', '#16A34A', '#F59E0B', '#FFFFFF'],
    });
  };

  const copySummary = () => {
    if (!assignments) return;
    const text = [
      `🎅 Secret Santa 2026 Assignments`,
      budget ? `🎁 Suggested Budget: ${budget}` : '',
      `Participants: ${assignments.length}`,
      `Generated with RandomPickFlow: https://randompickflow.online/secret-santa-generator`,
      '',
      ...assignments.map((a, i) => `${i + 1}. ${a.giver} → ${a.receiver}`),
    ]
      .filter(Boolean)
      .join('\n');

    copyToClipboard(text).then((ok) => {
      if (ok) {
        setCopied(true);
        soundEngine.unlock();
        soundEngine.playSuccess();
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const downloadSummary = () => {
    if (!assignments) return;
    const text = [
      `Secret Santa 2026 Assignments`,
      `Date Generated: ${new Date().toLocaleDateString()}`,
      budget ? `Budget Guideline: ${budget}` : '',
      '',
      ...assignments.map((a) => `${a.giver} gives a gift to: ${a.receiver}`),
      '',
      `Generated on RandomPickFlow: https://randompickflow.online/secret-santa-generator`,
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `secret-santa-assignments-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    soundEngine.unlock();
    soundEngine.playSuccess();
    URL.revokeObjectURL(url);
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
          { name: 'Secret Santa Generator', path: tool.path },
        ]}
      />

      {/* Main Interactive Tool Workspace */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Minimal Standard Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Fair, private Secret Santa matching with no registration, no email required, and custom exclusion rules.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNamesText('Alice\nBob\nCharlie\nDiana\nEthan\nFiona');
              setBudget('$25');
              setExclusions([]);
              setAssignments(null);
              setRevealedIdx(null);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Setup and Output Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Input and Configuration */}
          <div className="lg:col-span-5 space-y-6">
            {/* Participants Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="participants-input"
                  className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Participants ({participants.length})</span>
                </label>
                <span className="text-xs text-slate-500">One per line or comma-separated</span>
              </div>

              <textarea
                id="participants-input"
                rows={6}
                value={namesText}
                onChange={(e) => setNamesText(e.target.value)}
                placeholder="Emma&#10;Liam&#10;Noah&#10;Olivia&#10;Sophia"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-red-500 focus:outline-none transition-all font-mono"
              />

              {/* Budget selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-2">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  Suggested Gift Budget
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['$10', '$25', '$50', 'Any'].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        budget === b
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exclusion Rules */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Exclusion Rules (Optional)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Prevent couples or past matches from drawing each other
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addExclusion}
                    disabled={participants.length < 2}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add rule
                  </button>
                </div>

                {exclusions.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <select
                      value={ex.from}
                      onChange={(e) => updateExclusion(idx, 'from', e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-slate-800 dark:text-slate-200 flex-1"
                    >
                      {participants.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <span className="text-slate-400 font-medium">cannot draw</span>
                    <select
                      value={ex.cannotDraw}
                      onChange={(e) => updateExclusion(idx, 'cannotDraw', e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-slate-800 dark:text-slate-200 flex-1"
                    >
                      {participants.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeExclusion(idx)}
                      aria-label="Remove exclusion rule"
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleDraw}
                className="w-full py-3 px-4 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Draw Secret Santa Matches</span>
              </button>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{errorMsg}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Assignments & Private Reveal */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm min-h-[460px] flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Assignments &amp; Private Reveal</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pass the phone/screen so each participant can tap to reveal their match in private
                    </p>
                  </div>

                  {assignments && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={copySummary}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy All</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={downloadSummary}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Assignments List */}
                {!assignments ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                      <Gift className="w-7 h-7" />
                    </div>
                    <div className="max-w-sm">
                      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Ready to Draw Names
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Add participant names on the left, optionally set gift rules, and click Draw Secret Santa Matches.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                    {assignments.map((match, idx) => {
                      const isRevealed = revealedIdx === idx;
                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-xl border transition-all ${
                            isRevealed
                              ? 'border-violet-500 bg-violet-50/60 dark:bg-violet-950/40 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                              {match.giver}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.unlock();
                                soundEngine.playCardFlip();
                                setRevealedIdx(isRevealed ? null : idx);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:text-violet-600 transition-colors cursor-pointer"
                            >
                              {isRevealed ? (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>Hide</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>Reveal</span>
                                </>
                              )}
                            </button>
                          </div>

                          <div className="mt-2 text-xs">
                            {isRevealed ? (
                              <p className="text-violet-800 dark:text-violet-300 font-semibold flex items-center gap-1.5">
                                <Gift className="w-3.5 h-3.5 text-violet-600" />
                                <span>Gives to: <strong>{match.receiver}</strong></span>
                              </p>
                            ) : (
                              <p className="text-slate-400 italic">
                                Tap reveal to view assigned recipient
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {assignments && (
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>Assignments remain in your browser only.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAssignments(null);
                      setRevealedIdx(null);
                    }}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600 font-medium"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset &amp; Start Over</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SEO Explanatory Content Section */}
      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
