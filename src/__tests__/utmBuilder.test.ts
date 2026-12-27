import { describe, expect, it } from 'vitest';
import {
  buildUtmUrl,
  generateQrMatrix,
  generateShortlinkPreview,
  sanitizeUtmValue,
  UTM_PRESETS,
  validateUtmParams,
} from '@/lib/utmBuilder';
import type { UtmParams } from '@/types/copylens';

describe('UTM Link Builder & Validation Utilities', () => {
  it('sanitizes UTM values to lowercase snake_case and strips unsafe chars', () => {
    expect(sanitizeUtmValue('  Meta Paid Social! ')).toBe('meta_paid_social');
    expect(sanitizeUtmValue('Q4-Launch_2026')).toBe('q4-launch_2026');
  });

  it('validates required fields and flags invalid URLs', () => {
    const invalid: UtmParams = {
      baseUrl: 'not-a-domain',
      source: '',
      medium: '',
      campaign: '',
      content: '',
      term: '',
    };

    const result = validateUtmParams(invalid);
    expect(result.isValid).toBe(false);
    expect(result.errors.baseUrl).toBeDefined();
    expect(result.errors.source).toBeDefined();
    expect(result.errors.medium).toBeDefined();
    expect(result.errors.campaign).toBeDefined();
  });

  it('builds a clean standardized UTM URL while preserving existing query params', () => {
    const params: UtmParams = {
      baseUrl: 'https://copylens.ai/pricing?plan=pro',
      source: 'Google Ads',
      medium: 'CPC',
      campaign: 'Brand Search Q4',
      content: 'Headline A',
      term: 'copy grader',
    };

    const validation = validateUtmParams(params);
    expect(validation.isValid).toBe(true);
    expect(validation.warnings.length).toBeGreaterThan(0);

    const url = buildUtmUrl(params);
    expect(url).toContain('plan=pro');
    expect(url).toContain('utm_source=google_ads');
    expect(url).toContain('utm_medium=cpc');
    expect(url).toContain('utm_campaign=brand_search_q4');
    expect(url).toContain('utm_content=headline_a');
    expect(url).toContain('utm_term=copy_grader');
  });

  it('provides 3 valid preset templates and deterministic shortlink + QR matrix', () => {
    expect(UTM_PRESETS).toHaveLength(3);
    const metaUrl = buildUtmUrl({
      baseUrl: 'https://example.com/offer',
      ...UTM_PRESETS[0].params,
    });
    expect(metaUrl).toContain('utm_source=meta');

    const short1 = generateShortlinkPreview(metaUrl);
    const short2 = generateShortlinkPreview(metaUrl);
    expect(short1).toBe(short2);
    expect(short1).toMatch(/^clns\.ai\/[a-z0-9]{6}$/);

    const matrix = generateQrMatrix(metaUrl, 21);
    expect(matrix).toHaveLength(21);
    expect(matrix[0]).toHaveLength(21);
    // Top-left finder pattern corner must be filled
    expect(matrix[0][0]).toBe(true);
  });
});
