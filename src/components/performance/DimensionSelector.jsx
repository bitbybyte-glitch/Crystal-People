import { Star } from "lucide-react";

export function DimensionSelector({ label, description, value, onChange }) {
  const labels = {
    1: 'Needs Urgent Support',
    2: 'Below Expectations',
    3: 'Meets Expectations',
    4: 'Exceeds Expectations',
    5: 'Role Model / Exceptional'
  };

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
      <div className="flex items-center justify-between mb-1.5">
        <div>
          <span className="text-sm font-semibold text-slate-900 dark:text-white">{label}</span>
          <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
          {value}/5 — {labels[value]}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2 mt-2.5">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`py-2 rounded-lg font-bold text-sm transition flex items-center justify-center gap-1 border ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-[1.02]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {num}
              <Star className={`w-3.5 h-3.5 ${active ? 'fill-amber-300 text-amber-300' : 'text-slate-300 dark:text-slate-600'}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
