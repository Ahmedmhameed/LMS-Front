import { Award } from 'lucide-react';

interface ScoreBannerProps {
  score: number | null | undefined;
  maxScore?: number;
  title?: string;
  className?: string;
}

export function ScoreBanner({ score, maxScore, title = "Total Score", className = '' }: ScoreBannerProps) {
  return (
    <div className={`bg-gradient-to-r from-paper-100 via-paper-50 to-paper-100 dark:from-paper-800 dark:via-paper-900 dark:to-paper-800 border-2 border-gold/40 dark:border-gold/50 rounded-xl p-5 shadow-xs flex items-center justify-between ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gold/15 flex items-center justify-center text-gold">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-slate-400">{title}</p>
          <p className="text-2xl font-bold font-mono text-ink-900 dark:text-slate-100">
            {score !== null && score !== undefined ? score : '—'}
            {maxScore ? <span className="text-base text-ink-600 dark:text-slate-400 font-normal"> / {maxScore} pts</span> : ''}
          </p>
        </div>
      </div>
      <div className="text-end">
        <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-gold/20 text-gold border border-gold/30">
          GRADED RESULT
        </span>
      </div>
    </div>
  );
}
