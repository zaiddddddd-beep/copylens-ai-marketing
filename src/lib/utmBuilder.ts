import type { UtmParams, UtmPreset, UtmValidation } from '@/types/copylens';

export const UTM_PRESETS: UtmPreset[] = [
  {
    id: 'meta-paid',
    label: 'Meta Paid Social',
    description: 'Standardized paid social conversion campaign for Instagram & Facebook',
    params: {
      source: 'meta',
      medium: 'paid_social',
      campaign: 'q4_lead_magnet_retargeting',
      content: 'video_hook_benefit_v2',
      term: 'dtc_founders_25k',
    },
  },
  {
    id: 'google-search',
    label: 'Google Search CPC',
    description: 'High-intent non-brand search ad tracking with keyword term',
    params: {
      source: 'google',
      medium: 'cpc',
      campaign: 'nb_landing_page_grader',
      content: 'rsa_headline_variant_a',
      term: 'ai_copywriting_audit_tool',
    },
  },
  {
    id: 'newsletter',
    label: 'Weekly Newsletter',
    description: 'Lifecycle email click attribution with CTA placement tag',
    params: {
      source: 'newsletter',
      medium: 'email',
      campaign: 'growth_digest_issue_42',
      content: 'hero_cta_button',
      term: '',
    },
  },
];

export function sanitizeUtmValue(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\-.]/g, '');
}

export function validateUtmParams(params: UtmParams): UtmValidation {
  const errors: Partial<Record<keyof UtmParams, string>> = {};
  const warnings: string[] = [];

  const rawUrl = params.baseUrl.trim();
  if (!rawUrl) {
    errors.baseUrl = 'Destination URL is required.';
  } else {
    try {
      const parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
      if (!parsed.hostname.includes('.')) {
        errors.baseUrl = 'Enter a valid domain (e.g., https://yourdomain.com/offer).';
      }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.baseUrl = 'URL must use http:// or https://.';
      }
    } catch {
      errors.baseUrl = 'Destination URL is not valid.';
    }
  }

  if (!params.source.trim()) {
    errors.source = 'utm_source is required (e.g., meta, google, newsletter).';
  }
  if (!params.medium.trim()) {
    errors.medium = 'utm_medium is required (e.g., paid_social, cpc, email).';
  }
  if (!params.campaign.trim()) {
    errors.campaign = 'utm_campaign is required for attribution grouping.';
  }

  if (/[A-Z]/.test(`${params.source}${params.medium}${params.campaign}`)) {
    warnings.push('Uppercase characters detected—CopyLens automatically normalizes UTM tags to lowercase snake_case for clean GA4 grouping.');
  }

  if (/\s/.test(`${params.source}${params.medium}${params.campaign}${params.content}${params.term}`)) {
    warnings.push('Spaces in UTM tags are normalized to underscores (_) to prevent broken analytics reports.');
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings,
  };
}

export function buildUtmUrl(params: UtmParams): string {
  const validation = validateUtmParams(params);
  if (!validation.isValid) return '';

  const rawUrl = params.baseUrl.trim();
  const normalizedBase = rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
    ? rawUrl
    : `https://${rawUrl}`;

  const url = new URL(normalizedBase);

  const pairs: Array<[string, string]> = [
    ['utm_source', sanitizeUtmValue(params.source)],
    ['utm_medium', sanitizeUtmValue(params.medium)],
    ['utm_campaign', sanitizeUtmValue(params.campaign)],
    ['utm_content', sanitizeUtmValue(params.content)],
    ['utm_term', sanitizeUtmValue(params.term)],
  ];

  for (const [key, value] of pairs) {
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
  }

  return url.toString();
}

export function generateShortlinkPreview(fullUrl: string): string {
  if (!fullUrl) return 'clns.ai/------';
  let hash = 2166136261;
  for (let i = 0; i < fullUrl.length; i++) {
    hash ^= fullUrl.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const slug = (hash >>> 0).toString(36).slice(0, 6).padEnd(6, 'x');
  return `clns.ai/${slug}`;
}

/**
 * Generates a deterministic 21x21 QR-style visual matrix (with valid 7x7 finder patterns
 * and timing strips) from any URL so the QR preview renders crisply offline on GitHub Pages.
 */
export function generateQrMatrix(value: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const placeFinder = (startRow: number, startCol: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[startRow + r][startCol + c] = isBorder || isCenter;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Deterministic bit-stream fill for remaining data modules
  let seed = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 0x01000193);
  }

  const isReserved = (r: number, c: number): boolean => {
    const inTopLeft = r < 8 && c < 8;
    const inTopRight = r < 8 && c >= size - 8;
    const inBottomLeft = r >= size - 8 && c < 8;
    const inTiming = r === 6 || c === 6;
    return inTopLeft || inTopRight || inBottomLeft || inTiming;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isReserved(r, c)) continue;
      seed ^= (r * 31 + c * 17 + 7);
      seed = Math.imul(seed, 1664525) + 1013904223;
      matrix[r][c] = ((seed >>> 16) & 1) === 1;
    }
  }

  return matrix;
}
