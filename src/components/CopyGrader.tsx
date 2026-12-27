'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Diff,
  Mail,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  analyzeCopyWithOptionalByok,
  computeWordDiff,
  COPY_PRESETS,
} from '@/lib/copyAnalyzer';
import type {
  AuditResult,
  ByokSettings,
  CopyChannel,
  CopyInput,
  CopyPreset,
  CopyVariant,
} from '@/types/copylens';

interface CopyGraderProps {
  input: CopyInput;
  onInputChange: (next: CopyInput) => void;
  audit: AuditResult | null;
  onAuditComplete: (result: AuditResult) => void;
  onSaveAudit: (result: AuditResult) => void;
  isCurrentAuditSaved: boolean;
  onOpenLeadModal: () => void;
  byokSettings: ByokSettings;
}

const CHANNEL_OPTIONS: Array<{ value: CopyChannel; label: string }> = [
  { value: 'landing_page', label: 'Landing Page Hero' },
  { value: 'meta_ad', label: 'Meta / Paid Social Ad' },
  { value: 'ecommerce', label: 'E-Commerce Product' },
];

function scoreTone(score: number): {
  text: string;
  bar: string;
  ring: string;
  badge: string;
} {
  if (score >= 80) {
    return {
      text: 'text-emerald-700',
      bar: 'bg-emerald-500',
      ring: '#10b981',
      badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }
  if (score >= 62) {
    return {
      text: 'text-amber-700',
      bar: 'bg-amber-500',
      ring: '#f59e0b',
      badge: 'border-amber-200 bg-amber-50 text-amber-700',
    };
  }
  return {
    text: 'text-rose-700',
    bar: 'bg-rose-500',
    ring: '#ef4444',
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
  };
}

export function CopyGrader({
  input,
  onInputChange,
  audit,
  onAuditComplete,
  onSaveAudit,
  isCurrentAuditSaved,
  onOpenLeadModal,
  byokSettings,
}: CopyGraderProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedSummary, setStreamedSummary] = useState('');
  const [showDiff, setShowDiff] = useState(true);
  const [copiedVariantId, setCopiedVariantId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const streamTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  // Keep streamedSummary synced if a saved audit is loaded from Audit History
  useEffect(() => {
    if (audit && !isStreaming) {
      setStreamedSummary(audit.summaryStreamText);
    }
  }, [audit, isStreaming]);

  const handlePresetClick = (preset: CopyPreset) => {
    setFormError(null);
    onInputChange({
      headline: preset.headline,
      subheadline: preset.subheadline,
      cta: preset.cta,
      targetAudience: preset.targetAudience,
      channel: preset.channel,
    });
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.headline.trim() || !input.cta.trim()) {
      setFormError('Please enter at least a headline and CTA button text to run an audit.');
      return;
    }
    setFormError(null);

    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }

    setIsStreaming(true);
    setStreamedSummary('');

    const result = await analyzeCopyWithOptionalByok(input, byokSettings);
    onAuditComplete(result);

    // Token-by-token streaming UX for the executive diagnostic summary
    const tokens = result.summaryStreamText.split(' ');
    let tokenIndex = 0;

    streamTimerRef.current = window.setInterval(() => {
      tokenIndex += 2;
      if (tokenIndex >= tokens.length) {
        setStreamedSummary(result.summaryStreamText);
        setIsStreaming(false);
        if (streamTimerRef.current !== null) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
        }
      } else {
        setStreamedSummary(tokens.slice(0, tokenIndex).join(' '));
      }
    }, 28);
  };

  const handleCopyVariant = async (variant: CopyVariant) => {
    const formatted = `Headline: ${variant.headline}\nSubheadline: ${variant.subheadline}\nCTA: ${variant.cta}`;
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      // Clipboard fallback for restricted environments
    }
    setCopiedVariantId(variant.id);
    window.setTimeout(() => {
      setCopiedVariantId((prev) => (prev === variant.id ? null : prev));
    }, 1800);
  };

  const handleApplyVariant = (variant: CopyVariant) => {
    onInputChange({
      ...input,
      headline: variant.headline,
      subheadline: variant.subheadline,
      cta: variant.cta,
    });
  };

  const handleReset = () => {
    setFormError(null);
    onInputChange({
      headline: '',
      subheadline: '',
      cta: '',
      targetAudience: '',
      channel: 'landing_page',
    });
  };

  const tone = audit ? scoreTone(audit.overallScore) : scoreTone(80);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = audit
    ? circumference - (audit.overallScore / 100) * circumference
    : circumference;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT COLUMN: Copy Input & Presets */}
      <section
        aria-label="Copy Input Form"
        className="flex flex-col gap-5 lg:col-span-5"
      >
        {/* Preset Selector Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              1-Click Realistic Presets
            </span>
            <span className="text-xs text-slate-400">Load &amp; benchmark</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {COPY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset)}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700">
                    {preset.label}
                  </span>
                </div>
                <span className="mt-1 inline-block rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 ring-1 ring-slate-200/80">
                  {preset.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Form Card */}
        <form
          onSubmit={handleRunAudit}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Audit Your Marketing Copy
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>

          <div className="space-y-4">
            {/* Channel */}
            <div>
              <label
                htmlFor="copy-channel"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Channel Context
              </label>
              <select
                id="copy-channel"
                value={input.channel}
                onChange={(e) =>
                  onInputChange({
                    ...input,
                    channel: e.target.value as CopyChannel,
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {CHANNEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Headline */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="copy-headline"
                  className="text-xs font-semibold text-slate-700"
                >
                  Headline <span className="text-rose-500">*</span>
                </label>
                <span className="font-mono text-[11px] text-slate-400">
                  {input.headline.trim()
                    ? `${input.headline.trim().split(/\s+/).length} words`
                    : '0 words'}
                </span>
              </div>
              <input
                id="copy-headline"
                type="text"
                value={input.headline}
                onChange={(e) =>
                  onInputChange({ ...input, headline: e.target.value })
                }
                placeholder="e.g., Cut Wasted Ad Spend by 38% in Under 4 Minutes"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Subheadline */}
            <div>
              <label
                htmlFor="copy-subheadline"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Subheadline / Primary Body Copy
              </label>
              <textarea
                id="copy-subheadline"
                rows={3}
                value={input.subheadline}
                onChange={(e) =>
                  onInputChange({ ...input, subheadline: e.target.value })
                }
                placeholder="Explain the mechanism, proof, or risk-reversal supporting your headline..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* CTA */}
            <div>
              <label
                htmlFor="copy-cta"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Call-to-Action (CTA) <span className="text-rose-500">*</span>
              </label>
              <input
                id="copy-cta"
                type="text"
                value={input.cta}
                onChange={(e) =>
                  onInputChange({ ...input, cta: e.target.value })
                }
                placeholder="e.g., Get My Free Ad Audit"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Target Audience */}
            <div>
              <label
                htmlFor="copy-audience"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Target Audience (ICP)
              </label>
              <input
                id="copy-audience"
                type="text"
                value={input.targetAudience}
                onChange={(e) =>
                  onInputChange({ ...input, targetAudience: e.target.value })
                }
                placeholder="e.g., B2B SaaS growth leaders or DTC founders"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isStreaming}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Wand2 className="h-4 w-4" />
              <span>
                {isStreaming
                  ? 'Streaming Live Copy Audit...'
                  : 'Grade Copy & Generate 3 Variants'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>

      {/* RIGHT COLUMN: Live Streaming Audit Report & Rewritten Variants */}
      <section
        aria-label="Conversion Audit Results"
        className="flex flex-col gap-5 lg:col-span-7"
      >
        {!audit ? (
          <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Ready to Grade Your Conversion Copy
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              Pick one of the 3 presets on the left or paste your own headline,
              subheadline, and CTA to get a 0–100 conversion score, real
              Flesch-Kincaid readability math, and 3 A/B rewrite variants.
            </p>
          </div>
        ) : (
          <>
            {/* Score Overview + Streaming Executive Summary */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  {/* Radial Score Gauge */}
                  <div className="relative h-24 w-24 shrink-0">
                    <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke={tone.ring}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span
                        data-testid="overall-score-value"
                        className={`font-mono text-2xl font-extrabold ${tone.text}`}
                      >
                        {audit.overallScore}
                      </span>
                      <span className="font-mono text-[10px] font-semibold uppercase text-slate-400">
                        / 100
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${tone.badge}`}
                      >
                        Grade {audit.grade}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                        {audit.engineMode === 'local_nlp'
                          ? 'Deterministic NLP'
                          : `Live ${audit.engineMode.replace('byok_', '').toUpperCase()}`}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {audit.verdict}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Flesch-Kincaid Ease:{' '}
                      <strong className="font-mono text-slate-700">
                        {audit.readability.fleschKincaidEase}
                      </strong>{' '}
                      &middot; Grade {audit.readability.gradeLevel} &middot;{' '}
                      {audit.readability.wordCount} words &middot; Avg{' '}
                      {audit.readability.avgWordLength} chars/word
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                  <button
                    type="button"
                    onClick={() => onSaveAudit(audit)}
                    disabled={isCurrentAuditSaved}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      isCurrentAuditSaved
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700'
                    }`}
                  >
                    {isCurrentAuditSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        Saved to History
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        Save Audit
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onOpenLeadModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email Me Full Report
                  </button>
                </div>
              </div>

              {/* Streaming Commentary Box */}
              <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    Live Diagnostic Stream
                  </span>
                  {isStreaming && (
                    <span className="font-mono text-[10px] font-medium text-indigo-600">
                      Streaming tokens...
                    </span>
                  )}
                </div>
                <p
                  data-testid="streaming-summary"
                  className="text-sm leading-relaxed text-slate-700"
                >
                  {streamedSummary}
                  {isStreaming && <span className="stream-cursor" />}
                </p>
              </div>

              {/* 5 Sub-score Breakdown */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {audit.subScores.map((sub) => {
                  const subTone = scoreTone(sub.score);
                  return (
                    <div
                      key={sub.key}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">
                          {sub.label}
                        </span>
                        <span
                          className={`font-mono text-xs font-bold ${subTone.text}`}
                        >
                          {sub.score}/100
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${subTone.bar}`}
                          style={{ width: `${sub.score}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {sub.rationale}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-indigo-700">
                        Fix: {sub.suggestion}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Strengths vs Friction Points */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3.5">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    What’s Working
                  </h4>
                  <ul className="space-y-1.5 text-xs text-emerald-900/90">
                    {audit.diagnostics.strengths.length > 0 ? (
                      audit.diagnostics.strengths.map((item) => (
                        <li key={item}>&bull; {item}</li>
                      ))
                    ) : (
                      <li>&bull; Clear structure ready for high-impact headline rewrite.</li>
                    )}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-3.5">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-800">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Conversion Friction
                  </h4>
                  <ul className="space-y-1.5 text-xs text-rose-900/90">
                    {audit.diagnostics.frictionPoints.length > 0 ? (
                      audit.diagnostics.frictionPoints.map((item) => (
                        <li key={item}>&bull; {item}</li>
                      ))
                    ) : (
                      <li>&bull; Minimal friction—ready for multivariate A/B testing.</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* 3 High-Converting Rewritten Variants with Diff Highlights */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    3 High-Converting Rewrite Variants
                  </h3>
                  <p className="text-xs text-slate-500">
                    Side-by-side diff highlights show exactly what changed from
                    your control copy.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDiff((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    showDiff
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Diff className="h-3.5 w-3.5" />
                  {showDiff ? 'Diff Highlights: ON' : 'Diff Highlights: OFF'}
                </button>
              </div>

              <div className="space-y-4">
                {audit.variants.map((variant) => {
                  const headlineDiff = computeWordDiff(
                    audit.input.headline,
                    variant.headline
                  );
                  const ctaDiff = computeWordDiff(audit.input.cta, variant.cta);
                  const isCopied = copiedVariantId === variant.id;

                  return (
                    <article
                      key={variant.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-indigo-200"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                            {variant.angleLabel}
                          </span>
                          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {variant.badgeText}
                          </span>
                          <span className="font-mono text-xs font-semibold text-emerald-700">
                            {variant.projectedLift}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleApplyVariant(variant)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                          >
                            Test in Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyVariant(variant)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Headline with optional word-level diff */}
                      <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Headline
                        </span>
                        <p className="mt-1 text-sm font-bold leading-snug text-slate-900">
                          {showDiff
                            ? headlineDiff.map((seg, idx) => (
                                <span
                                  key={`${seg.type}-${idx}`}
                                  className={
                                    seg.type === 'added'
                                      ? 'mr-1 rounded bg-emerald-100/90 px-1 text-emerald-900'
                                      : seg.type === 'removed'
                                        ? 'mr-1 rounded bg-rose-100/80 px-1 text-rose-700 line-through opacity-75'
                                        : 'mr-1'
                                  }
                                >
                                  {seg.text}
                                </span>
                              ))
                            : variant.headline}
                        </p>

                        <span className="mt-3 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Subheadline
                        </span>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {variant.subheadline}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            CTA:
                          </span>
                          <span className="inline-flex flex-wrap items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                            {showDiff
                              ? ctaDiff.map((seg, idx) => (
                                  <span
                                    key={`${seg.type}-${idx}`}
                                    className={
                                      seg.type === 'added'
                                        ? 'rounded bg-emerald-100 px-1 text-emerald-900'
                                        : seg.type === 'removed'
                                          ? 'rounded bg-rose-100 px-1 text-rose-700 line-through opacity-75'
                                          : ''
                                    }
                                  >
                                    {seg.text}
                                  </span>
                                ))
                              : variant.cta}
                          </span>
                        </div>
                      </div>

                      <p className="mt-2.5 text-xs text-slate-600">
                        <strong className="text-slate-800">Why it converts:</strong>{' '}
                        {variant.whyItWorks}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
