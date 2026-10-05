import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../hooks/useConfirm';
import { callApi } from '../api/client';
import type { Rubric } from '../types';
import { Award, CheckCircle2, Send } from 'lucide-react';
import { toast } from 'sonner';

interface RubricGradingViewProps {
  submissionId: number;
  rubric: Rubric;
  onGraded: () => void;
}

export const RubricGradingView: React.FC<RubricGradingViewProps> = ({
  submissionId,
  rubric,
  onGraded,
}) => {
  const { token } = useAuth();
  const confirm = useConfirm();
  const [selections, setSelections] = useState<Record<number, { level_id: number; feedback?: string }>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSelectLevel = (criterionId: number, levelId: number) => {
    setSelections(prev => ({
      ...prev,
      [criterionId]: {
        ...prev[criterionId],
        level_id: levelId,
      },
    }));
  };

  const handleFeedbackChange = (criterionId: number, feedback: string) => {
    setSelections(prev => ({
      ...prev,
      [criterionId]: {
        ...prev[criterionId],
        feedback,
      },
    }));
  };

  // Compute live score preview
  let totalScorePreview = 0;
  rubric.criteria.forEach(crit => {
    const sel = selections[crit.id!];
    if (sel) {
      const lvl = crit.levels.find(l => l.id === sel.level_id);
      if (lvl) {
        totalScorePreview += lvl.points * (crit.weight ?? 1.0);
      }
    }
  });

  const handleSubmitGrade = async () => {
    if (!token) return;

    const evaluations = Object.entries(selections).map(([critId, data]) => ({
      criterion_id: Number(critId),
      level_id: data.level_id,
      feedback: data.feedback || '',
    }));

    if (evaluations.length < rubric.criteria.length) {
      const ok = await confirm({
        title: 'Incomplete Evaluation',
        message: 'You have not evaluated all criteria in the rubric. Submit anyway?',
        confirmLabel: 'Submit Anyway'
      });
      if (!ok) return;
    }

    setSubmitting(true);
    const res = await callApi('POST', `/submissions/${submissionId}/rubric-grade/${rubric.id}`, {
      token,
      body: { evaluations },
    });

    if (res.error) {
      toast.error(res.error);
    } else {
      onGraded();
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm space-y-4">
      <div className="flex justify-between items-center border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-600" />
          <h3 className="font-bold text-text text-base">{rubric.name} Evaluation</h3>
        </div>

        <div className="text-end">
          <span className="text-xs text-slate-500 block">Calculated Total</span>
          <span className="text-xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
            {totalScorePreview.toFixed(1)} pts
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {rubric.criteria.map(crit => {
          const currentSel = selections[crit.id!];
          return (
            <div key={crit.id} className="p-4 bg-slate-50/50 dark:bg-slate-800/40 rounded-xl border border-border space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm text-text">{crit.name}</h4>
                <span className="text-xs text-slate-400 font-mono">Weight: {crit.weight}x</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {crit.levels.map(lvl => {
                  const isSelected = currentSel?.level_id === lvl.id;
                  return (
                    <div
                      key={lvl.id}
                      onClick={() => handleSelectLevel(crit.id!, lvl.id!)}
                      className={`p-3 rounded-lg border text-xs cursor-pointer transition flex flex-col justify-between space-y-2 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-semibold ring-2 ring-indigo-500/20'
                          : 'border-border bg-surface text-secondary hover:border-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span>{lvl.name}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <span className="font-mono text-indigo-600 font-bold">{lvl.points} pts</span>
                    </div>
                  );
                })}
              </div>

              <input
                type="text"
                value={currentSel?.feedback || ''}
                onChange={e => handleFeedbackChange(crit.id!, e.target.value)}
                placeholder="Criterion feedback (optional)..."
                className="w-full p-2 text-xs border border-border-strong rounded-lg bg-surface text-text"
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={handleSubmitGrade}
          disabled={submitting}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
        >
          <Send className="w-4 h-4" /> {submitting ? 'Submitting Grade...' : 'Finalize Rubric Grade'}
        </button>
      </div>
    </div>
  );
};
