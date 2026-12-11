import { useState } from "react";
import { Database, Code, FileText, X, Check, Copy } from "lucide-react";
import { SUPABASE_SQL_SNIPPET, SUPABASE_CLIENT_SNIPPET } from "../data/architectureSnippets.js";

export function ArchitectureModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('sql');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Crystal People (Lite) — Supabase & AI Architecture
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Production database schema, client integration & assessment notes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 bg-white dark:bg-slate-900">
          {[
            { id: 'sql', label: 'Supabase SQL Schema', icon: Database },
            { id: 'client', label: 'Supabase JS Client', icon: Code },
            { id: 'note', label: 'Assessment Reflection Note', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700 dark:text-slate-300">
          {activeTab === 'sql' && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Run this migration in your Supabase SQL Editor to create the normalized `employees` and `reviews` tables.
                </p>
                <button
                  onClick={() => handleCopy(SUPABASE_SQL_SNIPPET)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy SQL'}
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 text-emerald-400 text-xs overflow-x-auto font-mono leading-relaxed">
                {SUPABASE_SQL_SNIPPET}
              </pre>
            </>
          )}

          {activeTab === 'client' && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` to swap local persistence for live Postgres.
                </p>
                <button
                  onClick={() => handleCopy(SUPABASE_CLIENT_SNIPPET)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy JS'}
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 text-sky-300 text-xs overflow-x-auto font-mono leading-relaxed">
                {SUPABASE_CLIENT_SNIPPET}
              </pre>
            </>
          )}

          {activeTab === 'note' && (
            <div className="space-y-4 leading-relaxed">
              <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-200 mb-1">
                  Why We Integrated AI This Way
                </h4>
                <p className="text-xs text-indigo-800 dark:text-indigo-300">
                  Instead of treating AI as a decorative chatbot, Crystal People (Lite) embeds Gemini at three high-friction workflow points:
                  (1) <strong>Score-Comment Consistency Auditing</strong> to prevent calibration bias when managers assign high scores alongside critical comments,
                  (2) <strong>Actionable Feedback Coaching</strong> that converts vague notes into concrete behavioral growth steps when any score is ≤ 3, and
                  (3) <strong>Natural-Language HR Analytics & 3-Month Employee Trend Synthesis</strong> so both managers and team members extract longitudinal meaning instantly.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  What We Would Improve With More Time
                </h4>
                <ul className="list-disc list-inside text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
                  <li>Supabase Auth with Magic Links + Row Level Security (RLS) so employees strictly read only their own rows.</li>
                  <li>Automated Slack/Email reminders on the 25th of each month for pending team check-ins.</li>
                  <li>Employee self-reflection submission prior to manager scoring for 360-degree calibration.</li>
                  <li>Exportable quarterly PDF calibration packets for leadership reviews.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
