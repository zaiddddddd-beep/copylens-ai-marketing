'use client';

import React, { useState } from 'react';
import {
  ArrowUpRight,
  GitCompare,
  History,
  Trash2,
} from 'lucide-react';
import type { SavedAudit } from '@/types/copylens';

interface AuditHistoryProps {
  audits: SavedAudit[];
  workspaceName: string;
  onLoadAudit: (saved: SavedAudit) => void;
  onDeleteAudit: (id: string) => void;
}

export function AuditHistory({
  audits,
  workspaceName,
  onLoadAudit,
  onDeleteAudit,
}: AuditHistoryProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleCompare = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedAudits = selectedIds
    .map((id) => audits.find((a) => a.id === id))
    .filter((item): item is SavedAudit => Boolean(item));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <History className="h-4 w-4 text-indigo-600" />
            Saved Copy Audits &mdash; {workspaceName}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Select any 2 saved audits to compare conversion scores side-by-side, or
            reload an audit into the Copy Grader.
          </p>
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Clear Comparison ({selectedIds.length}/2)
          </button>
        )}
      </div>

      {/* Side-by-Side Comparison View */}
      {comparedAudits.length === 2 && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Side-by-Side Audit Comparison
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {comparedAudits.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-slate-900">
                    {item.title}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-xs font-extrabold text-indigo-700">
                    {item.audit.overallScore}/100 ({item.audit.grade})
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-800">
                  &ldquo;{item.audit.input.headline}&rdquo;
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  CTA: <strong className="text-slate-700">{item.audit.input.cta}</strong> &middot;
                  Flesch-Kincaid: <strong className="font-mono">{item.audit.readability.fleschKincaidEase}</strong>
                </p>
                <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                  {item.audit.subScores.map((sub) => (
                    <div
                      key={sub.key}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-600">{sub.label}</span>
                      <span className="font-mono font-bold text-slate-900">
                        {sub.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* List of Saved Audits */}
      {audits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No saved audits in {workspaceName} yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Run an audit in the Copy Grader tab and click &ldquo;Save Audit&rdquo; to
            build your comparison archive.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {audits.map((saved) => {
            const isSelected = selectedIds.includes(saved.id);
            const score = saved.audit.overallScore;
            const badgeStyle =
              score >= 80
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : score >= 62
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200';

            return (
              <article
                key={saved.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-card transition-all ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-600">
                      {saved.audit.input.channel.replace('_', ' ')}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-xs font-bold ${badgeStyle}`}
                    >
                      {score}/100 &middot; {saved.audit.grade}
                    </span>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-sm font-bold text-slate-900">
                    {saved.audit.input.headline}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                    {saved.audit.input.subheadline}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-slate-400">
                    CTA: {saved.audit.input.cta} &middot;{' '}
                    {new Date(saved.savedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => toggleCompare(saved.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    {isSelected ? 'Selected' : 'Compare'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoadAudit(saved)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Reload
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAudit(saved.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:text-rose-600"
                      aria-label="Delete saved audit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
