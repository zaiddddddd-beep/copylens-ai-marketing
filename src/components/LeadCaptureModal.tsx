'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
  Webhook,
  X,
} from 'lucide-react';
import {
  buildLeadWebhookPayload,
  validateLeadForm,
} from '@/lib/webhookSimulator';
import type {
  AuditResult,
  LeadCaptureForm,
  WebhookPayload,
} from '@/types/copylens';

interface LeadCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  audit: AuditResult | null;
  defaultName: string;
  defaultEmail: string;
}

export function LeadCaptureModal({
  isOpen,
  onClose,
  audit,
  defaultName,
  defaultEmail,
}: LeadCaptureModalProps) {
  const [form, setForm] = useState<LeadCaptureForm>({
    fullName: defaultName,
    workEmail: defaultEmail,
    role: 'Growth / Marketing Lead',
    destination: 'hubspot',
    marketingConsent: true,
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof LeadCaptureForm, string>>
  >({});
  const [dispatchedPayload, setDispatchedPayload] =
    useState<WebhookPayload | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  if (!isOpen || !audit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const payload = buildLeadWebhookPayload(form, audit);
    setDispatchedPayload(payload);
  };

  const handleCopyJson = async () => {
    if (!dispatchedPayload) return;
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(dispatchedPayload, null, 2)
      );
    } catch {
      // ignore clipboard errors
    }
    setCopiedJson(true);
    window.setTimeout(() => setCopiedJson(false), 1800);
  };

  const handleClose = () => {
    setDispatchedPayload(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="lead-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Email Me This Full Audit Report
              </h2>
              <p className="text-xs text-slate-500">
                Lead-Capture &amp; HubSpot / Zapier Webhook Integration Simulator
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {!dispatchedPayload ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs text-indigo-900">
                Includes your <strong>{audit.overallScore}/100 ({audit.grade})</strong>{' '}
                scorecard, Flesch-Kincaid breakdown, and all 3 rewritten A/B
                variants. Submitting logs the exact CRM/automation JSON webhook
                payload right below.
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-name"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Full Name
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lead-email"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Work Email
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    value={form.workEmail}
                    onChange={(e) =>
                      setForm({ ...form, workEmail: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {errors.workEmail && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.workEmail}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-role"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Marketing Role
                  </label>
                  <select
                    id="lead-role"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option>Growth / Marketing Lead</option>
                    <option>Performance Marketer / Media Buyer</option>
                    <option>Founder / CEO</option>
                    <option>Copywriter / Content Strategist</option>
                    <option>Product Marketing Manager</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lead-destination"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Webhook Format
                  </label>
                  <select
                    id="lead-destination"
                    value={form.destination}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        destination: e.target.value as 'hubspot' | 'zapier',
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="hubspot">HubSpot Forms v3 Webhook</option>
                    <option value="zapier">Zapier Catch Hook JSON</option>
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={form.marketingConsent}
                  onChange={(e) =>
                    setForm({ ...form, marketingConsent: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  I agree to simulate sending this audit report &amp; inspect the
                  outbound CRM webhook payload (client-side demo only; no data
                  leaves your browser).
                </span>
              </label>
              {errors.marketingConsent && (
                <p className="text-xs text-rose-600">
                  {errors.marketingConsent}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Report &amp; Inspect Webhook
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">
                      HTTP 200 OK &mdash; Simulated{' '}
                      {dispatchedPayload.destination.toUpperCase()} Webhook
                      Delivered ({dispatchedPayload.latencyMs}ms)
                    </p>
                    <p className="font-mono text-[11px] text-emerald-700">
                      POST {dispatchedPayload.endpointUrl}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  {copiedJson ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied JSON
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Payload
                    </>
                  )}
                </button>
              </div>

              <div>
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Webhook className="h-3.5 w-3.5 text-indigo-600" />
                  Outbound JSON Payload
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-indigo-200">
                  {JSON.stringify(dispatchedPayload, null, 2)}
                </pre>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDispatchedPayload(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Test Another Webhook
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
