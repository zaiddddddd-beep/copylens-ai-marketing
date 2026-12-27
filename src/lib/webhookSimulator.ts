import type { AuditResult, LeadCaptureForm, WebhookPayload } from '@/types/copylens';

export interface LeadValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof LeadCaptureForm, string>>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLeadForm(form: LeadCaptureForm): LeadValidationResult {
  const errors: Partial<Record<keyof LeadCaptureForm, string>> = {};

  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your name.';
  }
  if (!form.workEmail.trim() || !EMAIL_REGEX.test(form.workEmail.trim())) {
    errors.workEmail = 'Please enter a valid work email address.';
  }
  if (!form.role.trim()) {
    errors.role = 'Select or enter your role.';
  }
  if (!form.marketingConsent) {
    errors.marketingConsent = 'Please confirm permission to send your audit report.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildLeadWebhookPayload(
  form: LeadCaptureForm,
  audit: AuditResult
): WebhookPayload {
  const topVariant = audit.variants[0];
  const isHubspot = form.destination === 'hubspot';

  return {
    event: isHubspot ? 'hubspot.contact.lead_magnet_submitted' : 'zapier.catch_hook.audit_report',
    webhookId: `wh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    destination: form.destination,
    endpointUrl: isHubspot
      ? 'https://api.hsforms.com/submissions/v3/integration/submit/2481904/copylens-audit-magnet'
      : 'https://hooks.zapier.com/hooks/catch/19482731/copylens-audit-report/',
    status: 200,
    latencyMs: 142,
    contact: {
      full_name: form.fullName.trim(),
      email: form.workEmail.trim().toLowerCase(),
      role: form.role.trim(),
      consent_opt_in: form.marketingConsent,
      lifecycle_stage: 'marketingqualifiedlead',
      lead_source: 'copylens_ai_interactive_grader',
    },
    audit_snapshot: {
      audit_id: audit.id,
      channel: audit.input.channel,
      overall_score: audit.overallScore,
      grade: audit.grade,
      flesch_kincaid_ease: audit.readability.fleschKincaidEase,
      headline_tested: audit.input.headline,
      cta_tested: audit.input.cta,
      top_recommended_variant: {
        angle: topVariant.angleLabel,
        headline: topVariant.headline,
        cta: topVariant.cta,
      },
    },
    attribution: {
      utm_source: 'copylens_app',
      utm_medium: 'interactive_tool',
      utm_campaign: 'microsaas_lead_magnet',
      tool_version: '1.0.0',
    },
  };
}
