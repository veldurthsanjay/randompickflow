import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Scale,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { localDb } from '../lib/storage/db';
import {
  cryptoRandomInt,
  generateBalancedTeams,
  pickClassroomStudent,
} from '../lib/random/engine';
import { sanitizeLabel } from '../lib/security/sanitize';
import { soundEngine } from '../lib/sound/audio';
import { useAppStore } from '../stores/useAppStore';
import { trackEvent } from '../lib/analytics/tracker';
import { ClassroomList, ClassroomStudent, GeneratedTeam } from '../types';

function createDefaultClassroom(): ClassroomList {
  const now = Date.now();
  const names = [
    'Aarav Sharma',
    'Maya Lin',
    'Liam Brooks',
    'Sofia Reyes',
    'Noah Patel',
    'Chloe Kim',
    'Lucas Meyer',
    'Priya Nair',
    'Ethan Davis',
    'Zara Al-Mansoor',
    'Mateo Cruz',
    'Nora Lindqvist',
  ];
  return {
    id: 'class_default_period1',
    name: 'Period 1: Biology',
    subject: 'Science',
    students: names.map((name, i) => ({
      id: `stu_${i}_${now}`,
      name,
      pickCount: 0,
      absent: false,
    })),
    questions: [
      'Summarize the main concept in one sentence.',
      'Give a real-world example of today’s topic.',
      'What question would you ask to test this idea?',
      'Compare two key terms from this chapter.',
      'Explain the first step in solving this problem.',
    ],
    pickedThisRoundIds: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function ClassroomPickerPage() {
  const tool = getToolBySlug('classroom-picker')!;
  const { presentationMode, setPresentationMode } = useAppStore();

  const [classrooms, setClassrooms] = useState<ClassroomList[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [selectionMode, setSelectionMode] = useState<'fairness' | 'equal'>('fairness');
  const [noRepeatRound, setNoRepeatRound] = useState(true);
  const [assignQuestion, setAssignQuestion] = useState(true);
  const [newClassName, setNewClassName] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newQuestion, setNewQuestion] = useState('');

  const [selectedStudent, setSelectedStudent] = useState<ClassroomStudent | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const [lastModeSummary, setLastModeSummary] = useState<string>('');
  const [roundNotice, setRoundNotice] = useState<string | null>(null);
  const [quickTeams, setQuickTeams] = useState<GeneratedTeam[] | null>(null);
  const [teamCount, setTeamCount] = useState(3);

  useEffect(() => {
    if (!presentationMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresentationMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presentationMode, setPresentationMode]);

  useEffect(() => {
    void localDb.listClassrooms().then(async (lists) => {
      if (lists.length === 0) {
        const def = createDefaultClassroom();
        await localDb.putClassroom(def);
        setClassrooms([def]);
        setActiveId(def.id);
      } else {
        setClassrooms(lists);
        setActiveId(lists[0].id);
      }
    });
  }, []);

  const activeClass = useMemo(
    () => classrooms.find((c) => c.id === activeId) ?? classrooms[0],
    [classrooms, activeId]
  );

  const persistActive = async (updated: ClassroomList) => {
    const withTime = { ...updated, updatedAt: Date.now() };
    await localDb.putClassroom(withTime);
    setClassrooms((prev) => prev.map((c) => (c.id === withTime.id ? withTime : c)));
  };

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeLabel(newClassName);
    if (!name) return;
    const now = Date.now();
    const created: ClassroomList = {
      id: `class_${now}`,
      name,
      students: [],
      questions: [],
      pickedThisRoundIds: [],
      createdAt: now,
      updatedAt: now,
    };
    await localDb.putClassroom(created);
    setClassrooms((prev) => [created, ...prev]);
    setActiveId(created.id);
    setNewClassName('');
  };

  const handleDeleteClassroom = async (id: string) => {
    if (classrooms.length <= 1) return;
    await localDb.deleteClassroom(id);
    const remaining = classrooms.filter((c) => c.id !== id);
    setClassrooms(remaining);
    setActiveId(remaining[0].id);
  };

  const handleAddStudents = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass || !newStudentName.trim()) return;
    const parts = newStudentName
      .split(/[\n,]/)
      .map((s) => sanitizeLabel(s))
      .filter(Boolean);
    const added: ClassroomStudent[] = parts.map((name, idx) => ({
      id: `stu_${Date.now()}_${idx}`,
      name,
      pickCount: 0,
      absent: false,
    }));
    await persistActive({
      ...activeClass,
      students: [...activeClass.students, ...added],
    });
    setNewStudentName('');
  };

  const handlePickStudent = async () => {
    if (!activeClass) return;
    setRoundNotice(null);

    const excludeSet = noRepeatRound ? new Set(activeClass.pickedThisRoundIds) : undefined;
    let pick = pickClassroomStudent(activeClass.students, {
      mode: selectionMode,
      excludeIds: excludeSet,
    });

    let resetRound = false;
    // If everyone present was already picked this round, start a fresh cycle with a visible notice
    if (!pick.student && noRepeatRound) {
      resetRound = true;
      pick = pickClassroomStudent(activeClass.students, { mode: selectionMode });
    }

    if (!pick.student) {
      setRoundNotice('No present students available to pick. Uncheck absent status or add students first.');
      return;
    }

    if (resetRound) {
      setRoundNotice('Every present student has been called. Starting a fresh round automatically.');
    }

    const picked = pick.student;
    const question =
      assignQuestion && activeClass.questions.length > 0
        ? activeClass.questions[cryptoRandomInt(activeClass.questions.length)]
        : null;

    setSelectedStudent(picked);
    setSelectedQuestion(question);
    trackEvent('name_pick', { tool: 'classroom-picker' });
    trackEvent('tool_used', { tool: 'classroom-picker' });
    setLastModeSummary(
      pick.modeUsed === 'fairness'
        ? `Fairness Tracker (drawn from ${pick.candidatePoolSize} student${pick.candidatePoolSize === 1 ? '' : 's'} with fewest picks)`
        : `Equal-Probability Random (drawn equally from ${pick.candidatePoolSize} eligible students)`
    );

    soundEngine.unlock();
    soundEngine.playWin();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      void import('canvas-confetti').then((mod) =>
        mod.default({ particleCount: 45, spread: 55, origin: { y: 0.55 } })
      );
    }

    const updatedStudents = activeClass.students.map((s) =>
      s.id === picked.id ? { ...s, pickCount: s.pickCount + 1, lastPickedAt: Date.now() } : s
    );
    const nextRoundIds = resetRound
      ? [picked.id]
      : Array.from(new Set([...activeClass.pickedThisRoundIds, picked.id]));

    await persistActive({
      ...activeClass,
      students: updatedStudents,
      pickedThisRoundIds: nextRoundIds,
    });
  };

  const handleResetStats = async () => {
    if (!activeClass) return;
    await persistActive({
      ...activeClass,
      pickedThisRoundIds: [],
      students: activeClass.students.map((s) => ({ ...s, pickCount: 0, lastPickedAt: undefined })),
    });
    setSelectedStudent(null);
    setSelectedQuestion(null);
    setRoundNotice('Participation counts and current round reset.');
  };

  const handleQuickTeams = () => {
    if (!activeClass) return;
    const present = activeClass.students
      .filter((s) => !s.absent)
      .map((s) => ({ id: s.id, name: s.name }));
    const res = generateBalancedTeams(present, {
      mode: 'team-count',
      teamCount,
      assignCaptains: true,
    });
    setQuickTeams(res.teams);
  };

  const maxPicks = useMemo(() => {
    if (!activeClass || activeClass.students.length === 0) return 1;
    return Math.max(1, ...activeClass.students.map((s) => s.pickCount));
  }, [activeClass]);

  const presentCount = activeClass ? activeClass.students.filter((s) => !s.absent).length : 0;

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        toolSlug={tool.slug}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: tool.name, path: tool.path },
        ]}
      />

      <section
        className={
          presentationMode
            ? 'fixed inset-0 z-50 h-[100dvh] w-full bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col overflow-hidden'
            : 'mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 space-y-6'
        }
      >
        {presentationMode ? (
          <>
            <div className="shrink-0 w-full flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-2.5 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs">
              <div className="min-w-0 text-xs sm:text-sm font-semibold text-violet-700 dark:text-violet-400 truncate">
                {activeClass?.name} · {selectionMode === 'fairness' ? 'Fairness Tracker' : 'Equal Random'}
              </div>
              <button
                type="button"
                onClick={() => setPresentationMode(false)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-4 h-9 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Minimize2 className="w-4 h-4 shrink-0" />
                <span className="sm:hidden">Exit</span>
                <span className="hidden sm:inline">Exit Classroom Display</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain flex flex-col items-center p-4 sm:p-6">
              <div className="my-auto w-full max-w-2xl text-center space-y-5 sm:space-y-7">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-12 shadow-sm">
                  <div className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words">
                    {selectedStudent ? selectedStudent.name : 'Ready to pick a student'}
                  </div>
                  {selectedQuestion && (
                    <p className="mt-4 sm:mt-6 text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                      {selectedQuestion}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handlePickStudent()}
                  disabled={presentCount === 0}
                  className="px-7 py-3 sm:py-3.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm sm:text-base font-semibold cursor-pointer"
                >
                  Pick Next Student
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Random Student Picker
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  Random name picker for classroom teachers with student fairness tracker, rosters, and question prompts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPresentationMode(true)}
                className="self-start inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Classroom Presentation Mode</span>
              </button>
            </div>

            {/* Classroom Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                {classrooms.map((cls) => (
                  <div key={cls.id} className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(cls.id);
                        setSelectedStudent(null);
                        setSelectedQuestion(null);
                        setQuickTeams(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        activeClass?.id === cls.id
                          ? 'bg-violet-600 text-white'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cls.name} ({cls.students.length})
                    </button>
                    {classrooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteClassroom(cls.id)}
                        aria-label={`Delete ${cls.name}`}
                        className="px-2 py-1.5 bg-white dark:bg-slate-900 text-slate-400 hover:text-rose-600 border-l border-slate-200 dark:border-slate-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => void handleCreateClassroom(e)} className="flex items-center gap-2 w-full sm:w-auto min-w-0">
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="New class name…"
                  className="flex-1 sm:flex-initial min-w-0 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="shrink-0 inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Class</span>
                </button>
              </form>
            </div>

            {activeClass && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Main Picker Stage + Fairness Mode Switcher */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
                    {/* Clear distinction between Fairness Tracker and Equal Random */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        aria-pressed={selectionMode === 'fairness'}
                        onClick={() => setSelectionMode('fairness')}
                        className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                          selectionMode === 'fairness'
                            ? 'border-violet-600 ring-1 ring-violet-600/30 bg-violet-50/70 dark:bg-violet-950/40'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                          <Scale className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                          <span>Fairness Tracker Mode</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                          Prioritizes students with the fewest recorded selections so everyone participates evenly.
                        </p>
                      </button>

                      <button
                        type="button"
                        aria-pressed={selectionMode === 'equal'}
                        onClick={() => setSelectionMode('equal')}
                        className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                          selectionMode === 'equal'
                            ? 'border-violet-600 ring-1 ring-violet-600/30 bg-violet-50/70 dark:bg-violet-950/40'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                          <Shuffle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Equal-Probability Random</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                          Every eligible student has an equal chance of being selected on each draw.
                        </p>
                      </button>
                    </div>

                    {/* Selection Stage */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-7 text-center space-y-3">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {lastModeSummary || `${presentCount} present students ready`}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {selectedStudent ? selectedStudent.name : 'Select a student'}
                      </div>
                      {selectedQuestion && (
                        <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 max-w-lg mx-auto">
                          <span className="font-semibold text-violet-700 dark:text-violet-400">Question: </span>
                          {selectedQuestion}
                        </div>
                      )}
                      {roundNotice && (
                        <div
                          role="status"
                          className="mt-2 inline-block rounded-lg bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 px-3 py-1.5 text-xs font-medium text-violet-800 dark:text-violet-200"
                        >
                          {roundNotice}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={noRepeatRound}
                            onChange={(e) => setNoRepeatRound(e.target.checked)}
                            className="accent-violet-600"
                          />
                          <span>No repeats until full cycle</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={assignQuestion}
                            onChange={(e) => setAssignQuestion(e.target.checked)}
                            className="accent-violet-600"
                          />
                          <span>Pair random question</span>
                        </label>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handlePickStudent()}
                        disabled={presentCount === 0}
                        className="px-6 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                      >
                        Pick Student
                      </button>
                    </div>
                  </div>

                  {/* Random Question Bank & Quick Classroom Groups */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                        <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                        <span>Question Bank ({activeClass.questions.length})</span>
                      </div>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const q = sanitizeLabel(newQuestion);
                          if (!q) return;
                          await persistActive({
                            ...activeClass,
                            questions: [...activeClass.questions, q],
                          });
                          setNewQuestion('');
                        }}
                        className="flex gap-2 min-w-0"
                      >
                        <input
                          type="text"
                          value={newQuestion}
                          onChange={(e) => setNewQuestion(e.target.value)}
                          placeholder="Add prompt or quiz question…"
                          className="flex-1 min-w-0 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs"
                        />
                        <button
                          type="submit"
                          className="shrink-0 px-3 h-9 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </form>
                      <ul className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                        {activeClass.questions.map((q, idx) => (
                          <li key={idx} className="py-2 flex items-start justify-between gap-2">
                            <span className="text-slate-700 dark:text-slate-300">{q}</span>
                            <button
                              type="button"
                              onClick={() =>
                                void persistActive({
                                  ...activeClass,
                                  questions: activeClass.questions.filter((_, i) => i !== idx),
                                })
                              }
                              aria-label="Delete question"
                              className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                        <Users className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                        <span>Quick Class Groups</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={2}
                          max={Math.max(2, presentCount)}
                          value={teamCount}
                          onChange={(e) => setTeamCount(Math.max(2, Number(e.target.value) || 2))}
                          className="w-16 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs font-mono tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={handleQuickTeams}
                          disabled={presentCount < 2}
                          className="flex-1 h-9 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Split into {teamCount} Groups
                        </button>
                      </div>
                      {quickTeams && (
                        <div className="max-h-40 overflow-y-auto space-y-2 text-xs">
                          {quickTeams.map((t) => (
                            <div
                              key={t.id}
                              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5"
                            >
                              <div className="font-semibold text-slate-900 dark:text-slate-100">{t.name}</div>
                              <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                                {t.members.map((m) => m.name).join(', ')}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Roster & Participation Statistics */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        Roster & Participation ({activeClass.students.length})
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {presentCount} present · {activeClass.pickedThisRoundIds.length} called this round
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleResetStats()}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset counts</span>
                    </button>
                  </div>

                  <form onSubmit={(e) => void handleAddStudents(e)} className="flex gap-2 min-w-0">
                    <input
                      type="text"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      placeholder="Add student name (or comma list)…"
                      className="flex-1 min-w-0 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="shrink-0 px-3.5 h-9 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>

                  <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {activeClass.students.map((stu) => (
                      <div key={stu.id} className="px-3 py-2.5 flex items-center gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={!stu.absent}
                          onChange={() =>
                            void persistActive({
                              ...activeClass,
                              students: activeClass.students.map((s) =>
                                s.id === stu.id ? { ...s, absent: !s.absent } : s
                              ),
                            })
                          }
                          title={stu.absent ? 'Mark present' : 'Mark absent'}
                          className="accent-violet-600"
                        />
                        <div className="flex-1 min-w-0">
                          <div
                            className={`text-xs font-medium truncate ${
                              stu.absent
                                ? 'line-through text-slate-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {stu.name}
                          </div>
                          <div className="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-violet-600 transition-all"
                              style={{ width: `${(stu.pickCount / maxPicks) * 100}%` }}
                            />
                          </div>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 w-10 text-right">
                          {stu.pickCount}×
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void persistActive({
                              ...activeClass,
                              students: activeClass.students.filter((s) => s.id !== stu.id),
                            })
                          }
                          aria-label={`Remove ${stu.name}`}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {!presentationMode && (
        <section aria-label="Holiday seasonal classroom activities" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-10">
          <div className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-r from-violet-50/70 via-white to-purple-50/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-transparent p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm shadow-xs">
            <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
              <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
              <span>
                <strong>Planning holiday classroom activities?</strong> Engage students with free Christmas party trivia, games, and live countdowns.
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/christmas-party-games"
                className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
              >
                Christmas Party Games &rarr;
              </Link>
              <Link
                to="/christmas-countdown"
                className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
              >
                Holiday Countdown &rarr;
              </Link>
            </div>
          </div>
        </section>
      )}

      {!presentationMode && <ToolContentSection tool={tool} />}
    </>
  );
}
