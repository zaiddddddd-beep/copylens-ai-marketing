export type CopyChannel = 'landing_page' | 'meta_ad' | 'ecommerce';

export interface CopyInput {
  headline: string;
  subheadline: string;
  cta: string;
  targetAudience: string;
  channel: CopyChannel;
}

export interface CopyPreset extends CopyInput {
  id: string;
  label: string;
  badge: string;
  description: string;
}

export interface ReadabilityMetrics {
  fleschKincaidEase: number;
  gradeLevel: number;
  wordCount: number;
  sentenceCount: number;
  avgWordLength: number;
  syllableCount: number;
  readingLevelLabel: string;
}

export interface SubScoreDetail {
  key: 'clarity' | 'urgency' | 'benefitFocus' | 'readability' | 'ctaStrength';
  label: string;
  score: number;
  rationale: string;
  suggestion: string;
}

export type VariantAngle = 'benefit' | 'curiosity' | 'social_proof';

export interface CopyVariant {
  id: string;
  angle: VariantAngle;
  angleLabel: string;
  badgeText: string;
  headline: string;
  subheadline: string;
  cta: string;
  projectedLift: string;
  whyItWorks: string;
}

export interface DiffSegment {
  text: string;
  type: 'unchanged' | 'added' | 'removed';
}

export interface AuditResult {
  id: string;
  createdAt: string;
  engineMode: 'local_nlp' | 'byok_openai' | 'byok_gemini';
  overallScore: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D';
  verdict: string;
  summaryStreamText: string;
  subScores: SubScoreDetail[];
  readability: ReadabilityMetrics;
  diagnostics: {
    strengths: string[];
    frictionPoints: string[];
  };
  variants: CopyVariant[];
  input: CopyInput;
}

export interface SavedAudit {
  id: string;
  workspaceId: string;
  title: string;
  savedAt: string;
  audit: AuditResult;
}

export interface UtmParams {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
}

export interface UtmValidation {
  isValid: boolean;
  errors: Partial<Record<keyof UtmParams, string>>;
  warnings: string[];
}

export interface UtmPreset {
  id: string;
  label: string;
  description: string;
  params: Omit<UtmParams, 'baseUrl'>;
}

export interface SavedUtm {
  id: string;
  workspaceId: string;
  label: string;
  fullUrl: string;
  shortUrl: string;
  params: UtmParams;
  createdAt: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: string;
  workspaceName: string;
  avatarInitials: string;
  plan: 'Growth Pro' | 'Agency Team' | 'Starter Demo';
}

export interface ByokSettings {
  enabled: boolean;
  provider: 'openai' | 'gemini';
  apiKey: string;
  model: string;
}

export interface LeadCaptureForm {
  fullName: string;
  workEmail: string;
  role: string;
  destination: 'hubspot' | 'zapier';
  marketingConsent: boolean;
}

export interface WebhookPayload {
  event: string;
  webhookId: string;
  timestamp: string;
  destination: 'hubspot' | 'zapier';
  endpointUrl: string;
  status: number;
  latencyMs: number;
  contact: {
    full_name: string;
    email: string;
    role: string;
    consent_opt_in: boolean;
    lifecycle_stage: string;
    lead_source: string;
  };
  audit_snapshot: {
    audit_id: string;
    channel: CopyChannel;
    overall_score: number;
    grade: string;
    flesch_kincaid_ease: number;
    headline_tested: string;
    cta_tested: string;
    top_recommended_variant: {
      angle: string;
      headline: string;
      cta: string;
    };
  };
  attribution: {
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
    tool_version: string;
  };
}
