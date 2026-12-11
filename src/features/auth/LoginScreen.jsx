import { useState } from "react";
import {
  Sparkles, Database, ShieldCheck, CheckCircle2, MessageSquare,
  UserCheck, ChevronRight
} from "lucide-react";
import { EMPLOYEES_LIST, MANAGER_USER } from "../../data/seedData.js";
import { calcReviewAverage } from "../../utils/reviewUtils.js";

export function LoginScreen({ onLogin, reviews, onOpenArchitecture }) {
  const [selectedRosterId, setSelectedRosterId] = useState('emp-05');

  const featuredEmployees = EMPLOYEES_LIST.filter((e) => e.featured);
  const remainingEmployees = EMPLOYEES_LIST.filter((e) => !e.featured);

  const getEmployeeStats = (empId) => {
    const empReviews = reviews.filter((r) => r.employee_id === empId);
    const avg =
      empReviews.length > 0
        ? empReviews.reduce((acc, r) => acc + calcReviewAverage(r), 0) / empReviews.length
        : 0;
    return { count: empReviews.length, avg };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 font-black text-lg">
            C
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-lg">
                Crystal People
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                Lite
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Crystal Group • Internal Performance Check-In Portal
            </p>
          </div>
        </div>

        <button
          onClick={onOpenArchitecture}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-400 transition"
        >
          <Database className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">Setup & Architecture Guide</span>
          <span className="sm:hidden">SQL & Docs</span>
        </button>
      </header>

      {/* Main Login Selection */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm mb-4">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            AI-Assisted Monthly Check-Ins for our 20-Member Team
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
            Select a Workspace Role to Continue
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Instant role-based access for Crystal Group’s December 2026 check-in cycle. Choose the Manager console or inspect any employee’s personal performance timeline.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Manager Card (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border-2 border-indigo-600/90 shadow-xl shadow-indigo-950/5 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  Manager Access
                </span>
                <span className="text-xs font-medium text-slate-400">Full Team View</span>
              </div>

              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white font-bold text-lg flex items-center justify-center shadow-md">
                  {MANAGER_USER.avatar}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {MANAGER_USER.name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {MANAGER_USER.title}
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 mb-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Score all 20 employees across Output, Attendance & Teamwork
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                  AI Feedback Coach & Score-Comment Consistency Audit
                </li>
                <li className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-violet-500 shrink-0" />
                  Natural-Language HR Assistant for live team insights
                </li>
              </ul>
            </div>

            <button
              onClick={() => onLogin(MANAGER_USER)}
              className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Sign in as Manager
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Employee Cards (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                <UserCheck className="w-4 h-4" />
                Employee Portal (20 Team Members)
              </span>
              <span className="text-xs text-slate-400">Personal Timeline + AI Summary</span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Featured employees with multi-month check-in histories:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {featuredEmployees.map((emp) => {
                const stats = getEmployeeStats(emp.id);
                return (
                  <button
                    key={emp.id}
                    onClick={() => onLogin({ ...emp, role: 'employee' })}
                    className="group text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition">
                        {emp.avatar}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {emp.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {emp.title}
                        </div>
                        <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                          {stats.count} reviews • Avg {stats.avg.toFixed(1)}/5
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 transition" />
                  </button>
                );
              })}
            </div>

            {/* Selector for remaining 16 team members */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Or select any of the remaining 16 Crystal Group employees:
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  value={selectedRosterId}
                  onChange={(e) => setSelectedRosterId(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {remainingEmployees.map((emp) => {
                    const stats = getEmployeeStats(emp.id);
                    return (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {emp.title} ({stats.count} {stats.count === 1 ? 'review' : 'reviews'})
                      </option>
                    );
                  })}
                </select>
                <button
                  onClick={() => {
                    const emp = EMPLOYEES_LIST.find((e) => e.id === selectedRosterId);
                    if (emp) onLogin({ ...emp, role: 'employee' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white font-semibold text-sm transition shrink-0"
                >
                  Open Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 text-center text-xs text-slate-400">
        Crystal Group Internal Hiring Prototype • Data persisted locally with instant Supabase Postgres compatibility
      </footer>
    </div>
  );
}
