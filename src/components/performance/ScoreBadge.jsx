import { Star } from "lucide-react";

export function ScoreBadge({ score, size = 'md' }) {
  const num = Number(score);
  let colorClass = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  if (num >= 4.5) colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  else if (num >= 3.5) colorClass = 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
  else if (num > 0) colorClass = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';

  return (
    <span className={`inline-flex items-center gap-1 font-bold rounded-full border ${colorClass} ${sizeClass}`}>
      <Star className="w-3.5 h-3.5 fill-current" />
      {num > 0 ? num.toFixed(1) : 'N/A'}
    </span>
  );
}