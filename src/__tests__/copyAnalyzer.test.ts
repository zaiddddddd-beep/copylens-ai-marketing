import { describe, expect, it } from 'vitest';
import {
  analyzeCopy,
  calculateReadability,
  computeWordDiff,
  COPY_PRESETS,
  countSyllables,
} from '@/lib/copyAnalyzer';

describe('CopyLens NLP & Readability Heuristics', () => {
  it('counts syllables accurately across simple and complex English words', () => {
    expect(countSyllables('cat')).toBe(1);
    expect(countSyllables('fast')).toBe(1);
    expect(countSyllables('marketing')).toBe(3);
    expect(countSyllables('conversion')).toBe(3);
    expect(countSyllables('optimization')).toBeGreaterThanOrEqual(4);
  });

  it('computes realistic Flesch-Kincaid Reading Ease and Grade Level', () => {
    const simpleText = 'Save time today. Get clear results fast with one click.';
    const denseText =
      'Our comprehensive multi-tenant organizational architecture leverages synergistic operational methodologies for enterprise transformation.';

    const simpleStats = calculateReadability(simpleText);
    const denseStats = calculateReadability(denseText);

    expect(simpleStats.wordCount).toBe(10);
    expect(simpleStats.sentenceCount).toBe(2);
    expect(simpleStats.fleschKincaidEase).toBeGreaterThan(75);
    expect(denseStats.fleschKincaidEase).toBeLessThan(35);
    expect(simpleStats.fleschKincaidEase).toBeGreaterThan(denseStats.fleschKincaidEase);
  });

  it('scores high-converting benefit-led copy higher than jargon-heavy copy', () => {
    const weakPreset = COPY_PRESETS[0]; // SaaS Hero (jargon + "Submit" CTA)
    const strongPreset = COPY_PRESETS[1]; // Meta Ad (numbers, urgency, strong CTA)

    const weakAudit = analyzeCopy(weakPreset);
    const strongAudit = analyzeCopy(strongPreset);

    expect(weakAudit.overallScore).toBeGreaterThanOrEqual(8);
    expect(weakAudit.overallScore).toBeLessThan(strongAudit.overallScore);
    expect(strongAudit.overallScore).toBeGreaterThanOrEqual(75);

    // Must return all 5 sub-score dimensions
    expect(strongAudit.subScores).toHaveLength(5);
    const keys = strongAudit.subScores.map((s) => s.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        'clarity',
        'benefitFocus',
        'ctaStrength',
        'readability',
        'urgency',
      ])
    );
  });

  it('generates 3 distinct rewritten variants (Benefit-Led, Curiosity/Hook, Social-Proof)', () => {
    const audit = analyzeCopy(COPY_PRESETS[2]);
    expect(audit.variants).toHaveLength(3);
    expect(audit.variants.map((v) => v.angle)).toEqual([
      'benefit',
      'curiosity',
      'social_proof',
    ]);
    for (const variant of audit.variants) {
      expect(variant.headline.length).toBeGreaterThan(10);
      expect(variant.subheadline.length).toBeGreaterThan(20);
      expect(variant.cta.length).toBeGreaterThan(3);
    }
  });

  it('computes accurate word-level diffs between control and rewritten headlines', () => {
    const segments = computeWordDiff(
      'Buy Now Today',
      'Claim My Free Trial Today'
    );
    const unchanged = segments.filter((s) => s.type === 'unchanged').map((s) => s.text);
    const removed = segments.filter((s) => s.type === 'removed').map((s) => s.text);
    const added = segments.filter((s) => s.type === 'added').map((s) => s.text);

    expect(unchanged).toContain('Today');
    expect(removed).toEqual(expect.arrayContaining(['Buy', 'Now']));
    expect(added).toEqual(expect.arrayContaining(['Claim', 'My', 'Free', 'Trial']));
  });
});
