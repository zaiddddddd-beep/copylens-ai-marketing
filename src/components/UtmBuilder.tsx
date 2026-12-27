'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  ExternalLink,
  Link2,
  QrCode,
  Trash2,
} from 'lucide-react';
import {
  buildUtmUrl,
  generateQrMatrix,
  generateShortlinkPreview,
  UTM_PRESETS,
  validateUtmParams,
} from '@/lib/utmBuilder';
import type { SavedUtm, UtmParams, UtmPreset } from '@/types/copylens';

interface UtmBuilderProps {
  savedUtms: SavedUtm[];
  onSaveUtm: (utm: Omit<SavedUtm, 'id' | 'workspaceId' | 'createdAt'>) => void;
  onDeleteUtm: (id: string) => void;
}

export function UtmBuilder({
  savedUtms,
  onSaveUtm,
  onDeleteUtm,
}: UtmBuilderProps) {
  const [params, setParams] = useState<UtmParams>({
    baseUrl: 'https://copylens.ai/audit',
    source: 'meta',
    medium: 'paid_social',
    campaign: 'q4_lead_magnet_retargeting',
    content: 'video_hook_benefit_v2',
    term: 'dtc_founders_25k',
  });
  const [label, setLabel] = useState('Q4 Meta Retargeting — Benefit Hook');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const validation = useMemo(() => validateUtmParams(params), [params]);
  const generatedUrl = useMemo(() => buildUtmUrl(params), [params]);
  const shortUrl = useMemo(
    () => generateShortlinkPreview(generatedUrl),
    [generatedUrl]
  );
  const qrMatrix = useMemo(
    () => generateQrMatrix(generatedUrl || 'https://copylens.ai'),
    [generatedUrl]
  );

  const handleApplyPreset = (preset: UtmPreset) => {
    setParams((prev) => ({
      ...prev,
      ...preset.params,
    }));
    setLabel(`${preset.label} Campaign`);
  };

  const handleCopy = async (text: string, key: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleSave = () => {
    if (!validation.isValid || !generatedUrl) return;
    onSaveUtm({
      label: label.trim() || `${params.source} / ${params.campaign}`,
      fullUrl: generatedUrl,
      shortUrl,
      params: { ...params },
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT: UTM Parameter Form */}
      <section className="space-y-5 lg:col-span-7">
        {/* Presets */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Channel UTM Templates
            </span>
            <span className="text-xs text-slate-400">GA4-standardized</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {UTM_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <span className="block text-xs font-bold text-slate-900">
                  {preset.label}
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {preset.params.source} / {preset.params.medium}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Form Fields */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Campaign UTM Link Builder
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="utm-label"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Internal Link Label
              </label>
              <input
                id="utm-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Q4 Meta Retargeting — Benefit Hook"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="utm-base-url"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Destination URL <span className="text-rose-500">*</span>
              </label>
              <input
                id="utm-base-url"
                type="url"
                value={params.baseUrl}
                onChange={(e) =>
                  setParams({ ...params, baseUrl: e.target.value })
                }
                placeholder="https://yourdomain.com/landing-page"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {validation.errors.baseUrl && (
                <p className="mt-1 text-xs text-rose-600">
                  {validation.errors.baseUrl}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="utm-source"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                utm_source <span className="text-rose-500">*</span>
              </label>
              <input
                id="utm-source"
                type="text"
                value={params.source}
                onChange={(e) =>
                  setParams({ ...params, source: e.target.value })
                }
                placeholder="meta, google, newsletter"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {validation.errors.source && (
                <p className="mt-1 text-xs text-rose-600">
                  {validation.errors.source}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="utm-medium"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                utm_medium <span className="text-rose-500">*</span>
              </label>
              <input
                id="utm-medium"
                type="text"
                value={params.medium}
                onChange={(e) =>
                  setParams({ ...params, medium: e.target.value })
                }
                placeholder="paid_social, cpc, email"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {validation.errors.medium && (
                <p className="mt-1 text-xs text-rose-600">
                  {validation.errors.medium}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="utm-campaign"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                utm_campaign <span className="text-rose-500">*</span>
              </label>
              <input
                id="utm-campaign"
                type="text"
                value={params.campaign}
                onChange={(e) =>
                  setParams({ ...params, campaign: e.target.value })
                }
                placeholder="q4_lead_magnet_retargeting"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {validation.errors.campaign && (
                <p className="mt-1 text-xs text-rose-600">
                  {validation.errors.campaign}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="utm-content"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                utm_content <span className="text-slate-400">(optional)</span>
              </label>
              <input
                id="utm-content"
                type="text"
                value={params.content}
                onChange={(e) =>
                  setParams({ ...params, content: e.target.value })
                }
                placeholder="hero_cta_variant_a"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="utm-term"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                utm_term <span className="text-slate-400">(optional)</span>
              </label>
              <input
                id="utm-term"
                type="text"
                value={params.term}
                onChange={(e) => setParams({ ...params, term: e.target.value })}
                placeholder="ai_copywriting_tool"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {validation.warnings.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              {validation.warnings.map((warn) => (
                <p key={warn} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{warn}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RIGHT: Live Preview, QR Code, Shortlink & Saved Library */}
      <section className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Link2 className="h-4 w-4 text-indigo-600" />
              Standardized UTM Output
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                validation.isValid
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {validation.isValid ? 'Valid GA4 URL' : 'Fix Errors'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 break-all">
            {generatedUrl || 'Enter a valid destination URL and required UTM parameters...'}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!validation.isValid}
              onClick={() => handleCopy(generatedUrl, 'main-url')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              {copiedKey === 'main-url' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied URL
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Full URL
                </>
              )}
            </button>
            <button
              type="button"
              disabled={!validation.isValid}
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save to Library
            </button>
          </div>

          {/* Shortlink + QR Code Preview */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Shortlink Preview
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-indigo-700">
                  {shortUrl}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Branded redirect preview for print, bio links, and social posts.
                </p>
              </div>
              <button
                type="button"
                disabled={!validation.isValid}
                onClick={() => handleCopy(`https://${shortUrl}`, 'short-url')}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                {copiedKey === 'short-url' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied Shortlink
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Shortlink
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <QrCode className="h-3 w-3" />
                Campaign QR Preview
              </div>
              <svg
                width="108"
                height="108"
                viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                className="rounded-lg border border-slate-100 bg-white p-1.5"
                role="img"
                aria-label="Deterministic QR preview for campaign UTM link"
              >
                {qrMatrix.map((row, rIdx) =>
                  row.map((filled, cIdx) =>
                    filled ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width={1}
                        height={1}
                        fill="#0f172a"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>
          </div>
        </div>

        {/* Saved UTM Library */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Saved UTM Library ({savedUtms.length})
            </h3>
            <span className="font-mono text-[10px] uppercase text-slate-400">
              localStorage
            </span>
          </div>

          {savedUtms.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
              No saved campaign links yet. Click &ldquo;Save to Library&rdquo; above to
              store standardized links for your workspace.
            </p>
          ) : (
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {savedUtms.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                        {item.fullUrl}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.fullUrl, item.id)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-indigo-600"
                        title="Copy UTM URL"
                      >
                        {copiedKey === item.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <a
                        href={item.fullUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-indigo-600"
                        title="Open URL in new tab"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteUtm(item.id)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-200 hover:text-rose-600"
                        title="Delete saved UTM"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
