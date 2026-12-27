'use client';

import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import type { ByokSettings } from '@/types/copylens';

interface ByokModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ByokSettings;
  onSave: (next: ByokSettings) => void;
}

export function ByokModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: ByokModalProps) {
  const [draft, setDraft] = useState<ByokSettings>(settings);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="byok-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-600" />
            <h2
              id="byok-modal-title"
              className="text-base font-bold text-slate-900"
            >
              AI Engine &amp; Optional BYOK Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close BYOK settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-6">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p>
              By default, CopyLens runs a <strong>100% client-side deterministic NLP &amp; Flesch-Kincaid engine</strong>{' '}
              with zero API keys required. Optionally enable BYOK below to
              enrich executive critiques with live OpenAI or Gemini calls
              directly from your browser.
            </p>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
            <div>
              <span className="block text-xs font-bold text-slate-900">
                Enable Client-Side BYOK LLM Enhancement
              </span>
              <span className="text-[11px] text-slate-500">
                Stored only in your browser’s localStorage
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.enabled}
              onChange={(e) =>
                setDraft({ ...draft, enabled: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="byok-provider"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Provider
              </label>
              <select
                id="byok-provider"
                value={draft.provider}
                onChange={(e) => {
                  const provider = e.target.value as 'openai' | 'gemini';
                  setDraft({
                    ...draft,
                    provider,
                    model:
                      provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.0-flash',
                  });
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="openai">OpenAI (Chat Completions)</option>
                <option value="gemini">Google Gemini API</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="byok-model"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Model ID
              </label>
              <input
                id="byok-model"
                type="text"
                value={draft.model}
                onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="byok-key"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              API Key
            </label>
            <input
              id="byok-key"
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder={
                draft.provider === 'openai' ? 'sk-...' : 'AIza...'
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Save Engine Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
