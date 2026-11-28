import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { RubricCriterion } from '../types';
import { Award, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

interface RubricBuilderProps {
  courseId: number;
  assignmentId?: number;
  onClose: () => void;
  onSaved: () => void;
}

export const RubricBuilder: React.FC<RubricBuilderProps> = ({
  courseId,
  assignmentId,
  onClose,
  onSaved,
}) => {
  const { token } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [criteria, setCriteria] = useState<RubricCriterion[]>([
    {
      name: 'Technical Accuracy',
      description: 'Correctness of implementation',
      weight: 1.0,
      levels: [
        { name: 'Needs Improvement', points: 2 },
        { name: 'Good', points: 8 },
        { name: 'Excellent', points: 10 },
      ],
    },
  ]);

  const handleAddCriterion = () => {
    setCriteria(prev => [
      ...prev,
      {
        name: 'New Criterion',
        weight: 1.0,
        levels: [
          { name: 'Basic', points: 5 },
          { name: 'Advanced', points: 10 },
        ],
      },
    ]);
  };

  const handleRemoveCriterion = (cIdx: number) => {
    setCriteria(prev => prev.filter((_, i) => i !== cIdx));
  };

  const handleAddLevel = (cIdx: number) => {
    setCriteria(prev =>
      prev.map((crit, idx) =>
        idx === cIdx
          ? {
              ...crit,
              levels: [...crit.levels, { name: 'Level Name', points: 5 }],
            }
          : crit
      )
    );
  };

  const handleRemoveLevel = (cIdx: number, lIdx: number) => {
    setCriteria(prev =>
      prev.map((crit, idx) =>
        idx === cIdx
          ? { ...crit, levels: crit.levels.filter((_, li) => li !== lIdx) }
          : crit
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !name.trim()) return;

    setSubmitting(true);
    const res = await callApi('POST', `/courses/${courseId}/rubrics`, {
      token,
      body: {
        name,
        description,
        assignment_id: assignmentId,
        criteria,
      },
    });

    if (res.error) {
      toast.error(res.error);
    } else {
      onSaved();
      onClose();
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-surface rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-action-link" />
            <h3 className="text-lg font-bold text-text">Rubric Composer</h3>
          </div>
          <button type="button" onClick={onClose} className="text-text-muted hover:text-text-muted">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-4 pe-1 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-secondary block mb-1">Rubric Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Essay Evaluation Rubric"
                className="w-full p-2.5 border border-border-strong rounded-lg text-sm bg-surface text-text"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-secondary block mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Brief description..."
                className="w-full p-2.5 border border-border-strong rounded-lg text-sm bg-surface text-text"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-border-subtle">
            <h4 className="font-bold text-sm text-text">Evaluation Criteria</h4>
            <button
              type="button"
              onClick={handleAddCriterion}
              className="px-3 py-1.5 bg-brand-50 text-action-link dark:bg-brand-950/40 dark:text-action-link rounded-lg text-xs font-semibold flex items-center gap-1 hover:bg-brand-100 transition"
            >
              <Plus className="w-4 h-4" /> Add Criterion
            </button>
          </div>

          {criteria.map((crit, cIdx) => (
            <div key={cIdx} className="p-4 bg-surface-elevated/50 rounded-xl border border-border space-y-3">
              <div className="flex justify-between items-center gap-3">
                <input
                  type="text"
                  required
                  value={crit.name}
                  onChange={e => {
                    const val = e.target.value;
                    setCriteria(prev => prev.map((c, i) => (i === cIdx ? { ...c, name: val } : c)));
                  }}
                  className="font-bold text-sm p-2 border border-border-strong rounded-lg bg-surface text-text flex-1"
                />

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-text-muted">Weight:</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={crit.weight}
                    onChange={e => {
                      const val = parseFloat(e.target.value) || 1.0;
                      setCriteria(prev => prev.map((c, i) => (i === cIdx ? { ...c, weight: val } : c)));
                    }}
                    className="w-16 p-1.5 border border-border-strong rounded-lg text-xs bg-surface text-text text-center font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveCriterion(cIdx)}
                    className="p-1.5 text-danger-500 hover:bg-danger-50 rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Levels grid */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center text-xs text-text-muted">
                  <span className="font-semibold">Performance Levels</span>
                  <button
                    type="button"
                    onClick={() => handleAddLevel(cIdx)}
                    className="text-action-link hover:underline flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <Plus className="w-3 h-3" /> Add Level
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {crit.levels.map((lvl, lIdx) => (
                    <div key={lIdx} className="p-2.5 bg-surface rounded-lg border border-border space-y-1.5">
                      <input
                        type="text"
                        required
                        value={lvl.name}
                        onChange={e => {
                          const val = e.target.value;
                          setCriteria(prev =>
                            prev.map((c, ci) =>
                              ci === cIdx
                                ? { ...c, levels: c.levels.map((l, li) => (li === lIdx ? { ...l, name: val } : l)) }
                                : c
                            )
                          );
                        }}
                        className="w-full text-xs font-semibold p-1 border border-border rounded bg-transparent"
                      />
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[10px] text-text-muted font-mono">Pts:</span>
                        <input
                          type="number"
                          step="0.5"
                          value={lvl.points}
                          onChange={e => {
                            const val = parseFloat(e.target.value) || 0;
                            setCriteria(prev =>
                              prev.map((c, ci) =>
                                ci === cIdx
                                  ? { ...c, levels: c.levels.map((l, li) => (li === lIdx ? { ...l, points: val } : l)) }
                                  : c
                              )
                            );
                          }}
                          className="w-16 p-1 border border-border rounded text-xs font-mono text-center"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveLevel(cIdx, lIdx)}
                          className="text-text-muted hover:text-danger-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-border-subtle">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-tone-300 text-text-muted rounded-lg text-xs font-medium hover:bg-surface-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || criteria.length === 0}
            className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save Rubric'}
          </button>
        </div>
      </form>
    </div>
  );
};
