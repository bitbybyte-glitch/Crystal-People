import { useEffect, useMemo, useState } from "react";
import {
  Users, CheckCircle2, Clock, AlertTriangle, Sparkles, Send, Star,
  MessageSquare, Search, RefreshCw, BarChart3, Lightbulb
} from "lucide-react";
import {
  CURRENT_MONTH, AVAILABLE_MONTHS, EMPLOYEES_LIST
} from "../../data/seedData.js";
import { calcReviewAverage, formatMonthLabel } from "../../utils/reviewUtils.js";
import { callGeminiAPI } from "../../services/gemini.js";
import { DimensionSelector } from "../../components/performance/DimensionSelector.jsx";

export function ManagerDashboard({ reviews, onSaveReview, onResetDemoData }) {
  // Roster filtering & selection
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'reviewed'
  const [selectedEmpId, setSelectedEmpId] = useState('emp-02'); // Default to Priya Nair (pending Dec)

  // Review form state
  const [reviewMonth, setReviewMonth] = useState(CURRENT_MONTH);
  const [outputQuality, setOutputQuality] = useState(4);
  const [attendance, setAttendance] = useState(5);
  const [teamwork, setTeamwork] = useState(4);
  const [comment, setComment] = useState('');
  const [submitBanner, setSubmitBanner] = useState(null);

  // AI Feedback Coach state
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResult, setCoachResult] = useState(null);

  // AI HR Assistant state
  const [hrQuery, setHrQuery] = useState('');
  const [hrLoading, setHrLoading] = useState(false);
  const [hrAnswer, setHrAnswer] = useState(null);

  const selectedEmployee = useMemo(
    () => EMPLOYEES_LIST.find((e) => e.id === selectedEmpId) || EMPLOYEES_LIST[0],
    [selectedEmpId]
  );

  // Load existing review if editing an already-reviewed employee+month
  useEffect(() => {
    const existing = reviews.find(
      (r) => r.employee_id === selectedEmpId && r.month === reviewMonth
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
    setCoachResult(null);
  }, [selectedEmpId, reviewMonth, reviews]);

  // Dashboard Metrics for CURRENT_MONTH
  const metrics = useMemo(() => {
    const currentMonthReviews = reviews.filter((r) => r.month === CURRENT_MONTH);
    const reviewedIds = new Set(currentMonthReviews.map((r) => r.employee_id));
    const reviewedCount = reviewedIds.size;
    const pendingCount = EMPLOYEES_LIST.length - reviewedCount;

    const avgScore =
      currentMonthReviews.length > 0
        ? currentMonthReviews.reduce((sum, r) => sum + calcReviewAverage(r), 0) /
          currentMonthReviews.length
        : 0;

    const flaggedCount = reviews.filter((r) => r.flagged_discrepancy).length;

    return { reviewedCount, pendingCount, avgScore, flaggedCount };
  }, [reviews]);

  // Filtered 20-employee roster
  const filteredRoster = useMemo(() => {
    return EMPLOYEES_LIST.filter((emp) => {
      const hasCurrentReview = reviews.some(
        (r) => r.employee_id === emp.id && r.month === CURRENT_MONTH
      );
      if (statusFilter === 'reviewed' && !hasCurrentReview) return false;
      if (statusFilter === 'pending' && hasCurrentReview) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          emp.name.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q) ||
          emp.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reviews, searchQuery, statusFilter]);

  // --------------------------------------------------------------------------
  // AI FEATURE 1: Feedback Coach & Consistency Check
  // --------------------------------------------------------------------------
  const handleRunFeedbackCoach = async () => {
    if (!comment.trim()) {
      setCoachResult({
        hasDiscrepancy: false,
        discrepancyReason: 'Please enter a brief draft comment first so AI can evaluate score alignment and coach your feedback.',
        improvedComment: '',
        actionItems: []
      });
      return;
    }

    setCoachLoading(true);
    const avg = ((outputQuality + attendance + teamwork) / 3).toFixed(2);

    const prompt = `Evaluate this monthly employee performance check-in draft for ${selectedEmployee.name} (${selectedEmployee.title}):
- Output Quality: ${outputQuality}/5
- Attendance: ${attendance}/5
- Teamwork: ${teamwork}/5
- Average Score: ${avg}/5
- Manager's Draft Comment: "${comment}"

Tasks:
1. Check for score-comment discrepancy: Does the sentiment of the written comment contradict the numeric scores (e.g., high scores >= 4 with harsh/negative text, or low scores <= 2.5 with purely glowing praise)?
2. Rewrite the manager's comment to be specific, constructive, empathetic, and clear (2-3 sentences max).
3. If any dimension is <= 3, provide 2 concrete, practical improvement actions for next month. If all scores >= 4, provide 1 stretch/growth suggestion.`;

    const schema = {
      type: 'OBJECT',
      properties: {
        hasDiscrepancy: { type: 'BOOLEAN' },
        discrepancyReason: { type: 'STRING' },
        improvedComment: { type: 'STRING' },
        actionItems: {
          type: 'ARRAY',
          items: { type: 'STRING' }
        }
      },
      required: ['hasDiscrepancy', 'discrepancyReason', 'improvedComment', 'actionItems']
    };

    try {
      const result = await callGeminiAPI({
        prompt,
        systemInstruction:
          'You are an executive HR calibration coach helping engineering and operations managers write fair, consistent, actionable monthly check-in feedback.',
        responseSchema: schema
      });
      setCoachResult(result);
    } catch {
      // Deterministic intelligent fallback when offline or rate-limited
      const lowerComment = comment.toLowerCase();
      const negativeWords = ['bad', 'poor', 'late', 'missed', 'slow', 'issue', 'problem', 'weak', 'fail', 'disappointing'];
      const positiveWords = ['great', 'excellent', 'amazing', 'awesome', 'strong', 'exceptional', 'good', 'reliable'];

      const hasNegText = negativeWords.some((w) => lowerComment.includes(w));
      const hasPosText = positiveWords.some((w) => lowerComment.includes(w));
      const numAvg = Number(avg);

      const discrepancy =
        (numAvg >= 4.0 && hasNegText && !hasPosText) ||
        (numAvg <= 2.7 && hasPosText && !hasNegText);

      const lowDims = [];
      if (outputQuality <= 3) lowDims.push('Output Quality');
      if (attendance <= 3) lowDims.push('Attendance');
      if (teamwork <= 3) lowDims.push('Teamwork');

      setCoachResult({
        hasDiscrepancy: discrepancy,
        discrepancyReason: discrepancy
          ? `Potential mismatch detected: Numeric average is ${avg}/5, while the written comment sentiment leans ${
              numAvg >= 4 ? 'critical' : 'overly positive'
            }. Consider aligning scores or clarifying context.`
          : `Numeric scores (${avg}/5) align well with the overall tone of your written feedback.`,
        improvedComment: `${comment.trim().replace(/\.$/, '')}. Moving into next month, let's build on these strengths${
          lowDims.length > 0
            ? ` while setting clear weekly milestones to elevate ${lowDims.join(' and ')}.`
            : ' and explore opportunities to share best practices across the team.'
        }`,
        actionItems:
          lowDims.length > 0
            ? [
                `Schedule a 15-minute mid-month sync focused specifically on ${lowDims[0]} expectations.`,
                'Define 2 measurable sprint habits to track progress before the next check-in.'
              ]
            : ['Nominate to lead an upcoming cross-functional knowledge-sharing session.']
      });
    } finally {
      setCoachLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // AI FEATURE 2: Natural Language HR Assistant
  // --------------------------------------------------------------------------
  const handleAskHR = async (customQuestion = null) => {
    const queryText = (customQuestion || hrQuery).trim();
    if (!queryText) return;
    if (customQuestion) setHrQuery(customQuestion);

    setHrLoading(true);

    // Build compact structured snapshot of all 20 employees & reviews
    const rosterContext = EMPLOYEES_LIST.map((emp) => {
      const empReviews = reviews
        .filter((r) => r.employee_id === emp.id)
        .sort((a, b) => b.month.localeCompare(a.month));
      const decReview = empReviews.find((r) => r.month === CURRENT_MONTH);
      return {
        name: emp.name,
        title: emp.title,
        department: emp.department,
        reviewedInDec2026: Boolean(decReview),
        reviews: empReviews.map((r) => ({
          month: r.month,
          output: r.output_quality,
          attendance: r.attendance,
          teamwork: r.teamwork,
          avg: calcReviewAverage(r),
          comment: r.comment
        }))
      };
    });

    const prompt = `Current Month: ${CURRENT_MONTH} (December 2026).
Team Roster & Monthly Performance Reviews (JSON):
${JSON.stringify(rosterContext)}

Manager Question: "${queryText}"

Answer concisely, accurately, and directly in plain English using bullet points where helpful. Reference exact employee names and scores from the dataset.`;

    try {
      const answer = await callGeminiAPI({
        prompt,
        systemInstruction:
          'You are Crystal People HR Intelligence, an internal analytics assistant for Crystal Group. Answer strictly based on the provided 20-employee review dataset.'
      });
      setHrAnswer(answer);
    } catch {
      // Deterministic local query fallback so HR queries always work seamlessly
      const q = queryText.toLowerCase();
      if (q.includes('not') || q.includes('pending') || q.includes('hasn') || q.includes('unreviewed')) {
        const pending = EMPLOYEES_LIST.filter(
          (e) => !reviews.some((r) => r.employee_id === e.id && r.month === CURRENT_MONTH)
        ).map((e) => e.name);
        setHrAnswer(
          `${pending.length} employees have not been reviewed yet for December 2026: ${pending.join(', ')}.`
        );
      } else if (q.includes('teamwork')) {
        const sorted = [...reviews]
          .sort((a, b) => b.teamwork - a.teamwork)
          .slice(0, 3)
          .map((r) => {
            const emp = EMPLOYEES_LIST.find((e) => e.id === r.employee_id);
            return `${emp?.name} (${r.teamwork}/5 in ${r.month})`;
          });
        setHrAnswer(`Top Teamwork scores recorded: ${sorted.join('; ')}.`);
      } else {
        const reviewedNames = EMPLOYEES_LIST.filter((e) =>
          reviews.some((r) => r.employee_id === e.id && r.month === CURRENT_MONTH)
        ).map((e) => e.name);
        setHrAnswer(
          `In December 2026, ${reviewedNames.length} of 20 employees have been reviewed (${reviewedNames.join(', ')}), with a team average of ${metrics.avgScore.toFixed(2)}/5.`
        );
      }
    } finally {
      setHrLoading(false);
    }
  };

  // Submit Review Handler
  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setSubmitBanner({
        type: 'error',
        text: 'Please add a written feedback comment before submitting the check-in.'
      });
      return;
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      employee_id: selectedEmpId,
      month: reviewMonth,
      output_quality: outputQuality,
      attendance,
      teamwork,
      comment: comment.trim(),
      created_at: new Date().toISOString(),
      flagged_discrepancy: Boolean(coachResult?.hasDiscrepancy)
    };

    onSaveReview(newReview);
    setSubmitBanner({
      type: 'success',
      text: `Saved ${formatMonthLabel(reviewMonth)} check-in for ${selectedEmployee.name}!`
    });
    setTimeout(() => setSubmitBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>REVIEWED ({formatMonthLabel(CURRENT_MONTH).toUpperCase()})</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {metrics.reviewedCount}
            </span>
            <span className="text-xs font-medium text-slate-400">/ 20 employees</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${(metrics.reviewedCount / 20) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>PENDING CHECK-INS</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {metrics.pendingCount}
            </span>
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400">remaining</span>
          </div>
          <p className="text-xs text-slate-400 mt-2.5">Target completion: Dec 31</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>TEAM AVG SCORE</span>
            <BarChart3 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {metrics.avgScore > 0 ? metrics.avgScore.toFixed(2) : '—'}
            </span>
            <span className="text-xs font-medium text-slate-400">/ 5.00</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2.5">
            Across Output, Attendance & Teamwork
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>AI FLAGGED ALERTS</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {metrics.flaggedCount}
            </span>
            <span className="text-xs font-medium text-slate-400">discrepancies</span>
          </div>
          <p className="text-xs text-slate-400 mt-2.5">Score vs. comment tone audits</p>
        </div>
      </div>

      {/* AI Ask HR Assistant Bar */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-violet-950 rounded-2xl p-5 sm:p-6 text-white shadow-lg border border-indigo-800/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-300" />
            </div>
            <h2 className="font-bold text-sm sm:text-base tracking-tight">
              Ask Crystal HR Assistant (Live Team Intelligence)
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              "Who hasn't been reviewed this month?",
              "Who has the highest teamwork score?",
              "Summarize Aarav's last 3 months"
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleAskHR(preset)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-indigo-100 transition"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskHR();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={hrQuery}
            onChange={(e) => setHrQuery(e.target.value)}
            placeholder="Ask anything about your 20 employees, pending check-ins, or score trends..."
            className="flex-1 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-indigo-200/60 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button
            type="submit"
            disabled={hrLoading}
            className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shrink-0"
          >
            {hrLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Ask AI
          </button>
        </form>

        {hrAnswer && (
          <div className="mt-4 p-4 rounded-xl bg-white/10 border border-white/15 text-xs sm:text-sm text-indigo-50 leading-relaxed whitespace-pre-line">
            {hrAnswer}
          </div>
        )}
      </div>

      {/* Main Split Grid: 20-Employee Roster (Left) + Monthly Check-In Form (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Team Roster (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" />
                Team Roster (20)
              </h3>
              <button
                onClick={onResetDemoData}
                title="Restore original seed data"
                className="text-[11px] text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition"
              >
                <RefreshCw className="w-3 h-3" />
                Reset Demo
              </button>
            </div>

            {/* Search & Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name, role, or department..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-1.5">
              {[
                { id: 'all', label: `All (20)` },
                { id: 'pending', label: `Pending (${metrics.pendingCount})` },
                { id: 'reviewed', label: `Reviewed (${metrics.reviewedCount})` }
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setStatusFilter(pill.id)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                    statusFilter === pill.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Roster List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[620px] overflow-y-auto">
            {filteredRoster.map((emp) => {
              const empReviews = reviews
                .filter((r) => r.employee_id === emp.id)
                .sort((a, b) => b.month.localeCompare(a.month));
              const decReview = empReviews.find((r) => r.month === CURRENT_MONTH);
              const latestReview = empReviews[0];
              const isSelected = emp.id === selectedEmpId;

              return (
                <button
                  key={emp.id}
                  onClick={() => setSelectedEmpId(emp.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition ${
                    isSelected
                      ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-l-4 border-l-indigo-600'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {emp.avatar}
                    </div>
                    <div className="truncate">
                      <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {emp.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {emp.department} • {emp.title}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {decReview ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        Reviewed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300">
                        <Clock className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                    {latestReview && (
                      <span className="text-[11px] font-medium text-slate-400">
                        Latest: {calcReviewAverage(latestReview).toFixed(1)}/5
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Monthly Check-In Form + AI Feedback Coach (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-bold text-base flex items-center justify-center shadow-sm">
                {selectedEmployee.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selectedEmployee.name}
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                    {selectedEmployee.department}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedEmployee.title}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Check-In Month
              </label>
              <select
                value={reviewMonth}
                onChange={(e) => setReviewMonth(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {AVAILABLE_MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {submitBanner && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                submitBanner.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
              }`}
            >
              {submitBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              {submitBanner.text}
            </div>
          )}

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <DimensionSelector
              label="1. Output Quality"
              description="Accuracy, completeness, craft, and reliability of deliverables"
              value={outputQuality}
              onChange={setOutputQuality}
            />
            <DimensionSelector
              label="2. Attendance & Punctuality"
              description="Dependability, meeting readiness, and proactive schedule communication"
              value={attendance}
              onChange={setAttendance}
            />
            <DimensionSelector
              label="3. Teamwork & Collaboration"
              description="Cross-functional communication, peer support, and constructive attitude"
              value={teamwork}
              onChange={setTeamwork}
            />

            {/* Written Comment */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-slate-900 dark:text-white">
                  Manager Written Feedback
                </label>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Composite Score: {((outputQuality + attendance + teamwork) / 3).toFixed(2)} / 5.00
                </span>
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`Write specific observations for ${selectedEmployee.name}'s ${formatMonthLabel(reviewMonth)} performance...`}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* AI Feedback Coach & Consistency Audit Panel */}
            <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/80 bg-indigo-50/50 dark:bg-indigo-950/30 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                    AI Feedback Coach & Consistency Check
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRunFeedbackCoach}
                  disabled={coachLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold transition"
                >
                  {coachLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {coachLoading ? 'Analyzing Draft...' : 'Audit & Polish Feedback'}
                </button>
              </div>

              {!coachResult && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Checks whether your 1–5 scores match the tone of your written comment, sharpens vague phrasing, and suggests improvement actions if any dimension is ≤ 3.
                </p>
              )}

              {coachResult && (
                <div className="space-y-3 pt-1">
                  {/* Consistency Flag */}
                  <div
                    className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                      coachResult.hasDiscrepancy
                        ? 'bg-amber-100/90 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                        : 'bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    {coachResult.hasDiscrepancy ? (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    )}
                    <div>
                      <span className="font-bold block">
                        {coachResult.hasDiscrepancy
                          ? 'Discrepancy Flagged Between Scores & Comment'
                          : 'Score & Tone Aligned'}
                      </span>
                      <span>{coachResult.discrepancyReason}</span>
                    </div>
                  </div>

                  {/* Rewritten Comment Suggestion */}
                  {coachResult.improvedComment && (
                    <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          Suggested Actionable Rewrite
                        </span>
                        <button
                          type="button"
                          onClick={() => setComment(coachResult.improvedComment)}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Use This Feedback
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        “{coachResult.improvedComment}”
                      </p>
                    </div>
                  )}

                  {/* Improvement Actions */}
                  {coachResult.actionItems?.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        Recommended Next-Month Focus Actions
                      </span>
                      <ul className="list-disc list-inside text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {coachResult.actionItems.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save {formatMonthLabel(reviewMonth)} Check-In
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
