import { useEffect, useMemo, useState } from "react";
import {
  Award, Calendar, Users, Sparkles, RefreshCw, TrendingUp, Clock
} from "lucide-react";
import { ScoreBadge } from "../../components/performance/ScoreBadge.jsx";
import { callGeminiAPI } from "../../services/gemini.js";
import { calcReviewAverage, formatMonthLabel } from "../../utils/reviewUtils.js";

export function EmployeeDashboard({ employee, reviews }) {
  const [aiSummary, setAiSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);

  const personalReviews = useMemo(() => {
    return reviews
      .filter((r) => r.employee_id === employee.id)
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [reviews, employee.id]);

  const stats = useMemo(() => {
    if (personalReviews.length === 0) {
      return { overallAvg: 0, outputAvg: 0, attendanceAvg: 0, teamworkAvg: 0, trendDelta: 0 };
    }
    const count = personalReviews.length;
    const outputAvg = personalReviews.reduce((s, r) => s + r.output_quality, 0) / count;
    const attendanceAvg = personalReviews.reduce((s, r) => s + r.attendance, 0) / count;
    const teamworkAvg = personalReviews.reduce((s, r) => s + r.teamwork, 0) / count;
    const overallAvg = (outputAvg + attendanceAvg + teamworkAvg) / 3;

    let trendDelta = 0;
    if (personalReviews.length >= 2) {
      trendDelta =
        calcReviewAverage(personalReviews[0]) - calcReviewAverage(personalReviews[1]);
    }

    return { overallAvg, outputAvg, attendanceAvg, teamworkAvg, trendDelta };
  }, [personalReviews]);

  const generateTrendSummary = async () => {
    if (personalReviews.length === 0) return;
    setSummaryLoading(true);

    const lastThree = personalReviews.slice(0, 3);
    const prompt = `Summarize the last ${lastThree.length} monthly performance reviews for ${employee.name} (${employee.title}, ${employee.department}) in plain, encouraging English (3-4 sentences max). Highlight key strengths, score progression, and 1 clear focus point for next month.

Reviews (newest first):
${JSON.stringify(
  lastThree.map((r) => ({
    month: r.month,
    output_quality: r.output_quality,
    attendance: r.attendance,
    teamwork: r.teamwork,
    average: calcReviewAverage(r),
    manager_comment: r.comment
  }))
)}`;

    try {
      const text = await callGeminiAPI({
        prompt,
        systemInstruction:
          'You are a supportive career growth coach summarizing an employee’s monthly check-in trajectory clearly and constructively.'
      });
      setAiSummary(text);
    } catch {
      const latest = lastThree[0];
      const oldest = lastThree[lastThree.length - 1];
      const latestAvg = calcReviewAverage(latest);
      const oldestAvg = calcReviewAverage(oldest);
      const direction =
        latestAvg > oldestAvg
          ? `upward momentum from ${oldestAvg.toFixed(1)} to ${latestAvg.toFixed(1)}`
          : latestAvg < oldestAvg
          ? `a slight dip from ${oldestAvg.toFixed(1)} to ${latestAvg.toFixed(1)}`
          : `consistent performance at ${latestAvg.toFixed(1)}/5`;

      setAiSummary(
        `Over your last ${lastThree.length} monthly check-ins, you have demonstrated ${direction}. Your manager consistently highlights your contributions in ${
          latest.output_quality >= latest.teamwork ? 'Output Quality' : 'Teamwork'
        } (${Math.max(latest.output_quality, latest.teamwork)}/5). Going into next month, keep building on your recent feedback: "${latest.comment}"`
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    setAiSummary('');
    if (personalReviews.length > 0) {
      generateTrendSummary();
    }
  }, [employee.id]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Personalized Employee Hero Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
            {employee.avatar}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {employee.name}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                {employee.department}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {employee.title} • Crystal Group Team Member
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Overall Rating
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats.overallAvg > 0 ? stats.overallAvg.toFixed(2) : '—'}
              </span>
              <span className="text-xs text-slate-400">/ 5.0</span>
            </div>
          </div>
          {personalReviews.length >= 2 && (
            <div
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                stats.trendDelta >= 0
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              {stats.trendDelta >= 0 ? `+${stats.trendDelta.toFixed(2)}` : stats.trendDelta.toFixed(2)}
            </div>
          )}
        </div>
      </div>

      {/* Dimension Averages */}
      {personalReviews.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Output Quality Avg', val: stats.outputAvg, icon: Award },
            { label: 'Attendance Avg', val: stats.attendanceAvg, icon: Calendar },
            { label: 'Teamwork Avg', val: stats.teamworkAvg, icon: Users }
          ].map((dim) => {
            const Icon = dim.icon;
            return (
              <div
                key={dim.label}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {dim.label}
                  </span>
                </div>
                <ScoreBadge score={dim.val} size="sm" />
              </div>
            );
          })}
        </div>
      )}

      {/* AI 3-Month Performance Trend Summary */}
      <div className="bg-gradient-to-r from-indigo-50 via-white to-violet-50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-violet-950/40 rounded-2xl border border-indigo-200/80 dark:border-indigo-900 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                AI 3-Month Performance Trend Summary
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Plain-English synthesis of your recent check-in history
              </p>
            </div>
          </div>

          {personalReviews.length > 0 && (
            <button
              onClick={generateTrendSummary}
              disabled={summaryLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${summaryLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>

        {personalReviews.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No monthly check-ins have been logged for your profile yet. Once your manager submits your first monthly check-in, your AI performance synthesis will appear here automatically.
          </p>
        ) : summaryLoading ? (
          <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 py-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            Synthesizing your multi-month check-in trajectory...
          </div>
        ) : (
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {aiSummary}
          </p>
        )}
      </div>

      {/* Chronological Timeline View */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-5 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          Monthly Check-In Timeline ({personalReviews.length})
        </h3>

        {personalReviews.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
            <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No Check-In Records Yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Switch to the Manager account (Sarah Jenkins) to log a December 2026 review for {employee.name} and see it appear here immediately.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 border-l-2 border-indigo-100 dark:border-indigo-900/80 space-y-6">
            {personalReviews.map((rev, idx) => {
              const avg = calcReviewAverage(rev);
              return (
                <div key={rev.id} className="relative">
                  {/* Timeline Node Dot */}
                  <span
                    className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-4 border-white dark:border-slate-900 ${
                      idx === 0 ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />

                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-base text-slate-900 dark:text-white">
                          {formatMonthLabel(rev.month)}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          Reviewed by Sarah Jenkins •{' '}
                          {new Date(rev.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <ScoreBadge score={avg} />
                    </div>

                    {/* Dimension Pill Breakdown */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70">
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Output Quality
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {rev.output_quality} / 5
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70">
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Attendance
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {rev.attendance} / 5
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70">
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Teamwork
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {rev.teamwork} / 5
                        </span>
                      </div>
                    </div>

                    {/* Manager Feedback Quote */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      “{rev.comment}”
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
