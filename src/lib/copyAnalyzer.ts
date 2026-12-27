import type {
  AuditResult,
  ByokSettings,
  CopyInput,
  CopyPreset,
  CopyVariant,
  DiffSegment,
  ReadabilityMetrics,
  SubScoreDetail,
} from '@/types/copylens';

export const COPY_PRESETS: CopyPreset[] = [
  {
    id: 'saas-hero',
    label: 'SaaS Hero',
    badge: 'B2B SaaS',
    description: 'Weak feature-heavy hero copy ready for conversion optimization',
    channel: 'landing_page',
    headline: 'Our Platform Leverages Synergy to Optimize Enterprise Workflows',
    subheadline:
      'We provide a comprehensive cloud-based solution with advanced dashboard integrations and multi-tenant architecture for modern organizations.',
    cta: 'Submit',
    targetAudience: 'VP of Operations at 50-500 person SaaS companies',
  },
  {
    id: 'meta-ad',
    label: 'Meta Paid Ad',
    badge: 'Paid Social',
    description: 'Performance creative targeting DTC founders on Instagram & Facebook',
    channel: 'meta_ad',
    headline: 'Stop Burning 38% of Your Ad Spend on Unqualified Clicks',
    subheadline:
      'See which creatives actually drive 30-day LTV in under 4 minutes. Join 2,400+ growth teams cutting CPA before Q4 peaks.',
    cta: 'Get My Free Ad Audit Now',
    targetAudience: 'DTC e-commerce founders spending $25k+/mo on Meta Ads',
  },
  {
    id: 'ecommerce-product',
    label: 'E-Commerce Product',
    badge: 'DTC Store',
    description: 'High-ticket ergonomic desk chair product page headline & CTA',
    channel: 'ecommerce',
    headline: 'Ergonomic Office Chair with Adjustable Lumbar Support',
    subheadline:
      'Made with breathable mesh and aluminum base. Available in 4 colors with standard shipping across the US.',
    cta: 'Buy Now',
    targetAudience: 'Remote software engineers working 8+ hours daily',
  },
];

const BENEFIT_WORDS = new Set([
  'save',
  'cut',
  'boost',
  'grow',
  'faster',
  'double',
  'triple',
  'revenue',
  'roi',
  'profit',
  'convert',
  'conversions',
  'hours',
  'minutes',
  'sleep',
  'pain',
  'relief',
  'free',
  'unlock',
  'automate',
  'eliminate',
  'scale',
  'results',
  'ltv',
  'cpa',
  'pipeline',
  'bookings',
  'ship',
  'win',
  'clarity',
  'effortless',
]);

const URGENCY_WORDS = new Set([
  'now',
  'today',
  'instant',
  'instantly',
  'minutes',
  'seconds',
  'before',
  'stop',
  'limited',
  'deadline',
  'fast',
  'quick',
  'immediately',
  'never',
  'without',
  'start',
  'this week',
  'q4',
  '24h',
  'live',
  'right now',
]);

const JARGON_WORDS = new Set([
  'synergy',
  'leverage',
  'leverages',
  'comprehensive',
  'solution',
  'paradigm',
  'ecosystem',
  'innovative',
  'next-gen',
  'multi-tenant',
  'holistic',
  'utilize',
  'optimize',
  'robust',
  'seamless',
  'empower',
  'scalable',
  'cutting-edge',
  'disruptive',
]);

const STRONG_CTA_VERBS = new Set([
  'get',
  'start',
  'claim',
  'unlock',
  'build',
  'audit',
  'try',
  'book',
  'calculate',
  'see',
  'generate',
  'download',
  'launch',
  'grab',
  'reserve',
  'create',
  'analyze',
]);

const WEAK_CTAS = new Set([
  'submit',
  'click here',
  'learn more',
  'buy now',
  'sign up',
  'register',
  'send',
  'go',
  'ok',
]);

export function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!cleaned) return 0;
  if (cleaned.length <= 3) return 1;

  let normalized = cleaned
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  if (!normalized) return 1;

  const vowelGroups = normalized.match(/[aeiouy]{1,2}/g);
  const count = vowelGroups ? vowelGroups.length : 1;
  return Math.max(1, count);
}

export function calculateReadability(text: string): ReadabilityMetrics {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      fleschKincaidEase: 0,
      gradeLevel: 0,
      wordCount: 0,
      sentenceCount: 0,
      avgWordLength: 0,
      syllableCount: 0,
      readingLevelLabel: 'No copy provided',
    };
  }

  const words = trimmed
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter(Boolean);

  const wordCount = Math.max(1, words.length);
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = Math.max(1, sentences.length);

  let totalLetters = 0;
  let syllableCount = 0;

  for (const word of words) {
    const letters = word.replace(/[^a-zA-Z]/g, '');
    totalLetters += letters.length || word.length;
    syllableCount += countSyllables(word);
  }

  const wordsPerSentence = wordCount / sentenceCount;
  const syllablesPerWord = syllableCount / wordCount;

  const rawEase = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  const fleschKincaidEase = Math.round(Math.max(0, Math.min(100, rawEase)) * 10) / 10;

  const rawGrade = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
  const gradeLevel = Math.round(Math.max(1, Math.min(18, rawGrade)) * 10) / 10;

  const avgWordLength = Math.round((totalLetters / wordCount) * 10) / 10;

  let readingLevelLabel = 'Executive / Dense';
  if (fleschKincaidEase >= 75) {
    readingLevelLabel = 'Effortless (6th–7th Grade)';
  } else if (fleschKincaidEase >= 60) {
    readingLevelLabel = 'Crisp Web Copy (8th Grade)';
  } else if (fleschKincaidEase >= 45) {
    readingLevelLabel = 'Moderate (High School)';
  } else if (fleschKincaidEase >= 30) {
    readingLevelLabel = 'Academic / Heavy';
  }

  return {
    fleschKincaidEase,
    gradeLevel,
    wordCount,
    sentenceCount,
    avgWordLength,
    syllableCount,
    readingLevelLabel,
  };
}

function clampScore(value: number): number {
  return Math.round(Math.max(8, Math.min(99, value)));
}

function tokenizeLower(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9%\-\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function computeGrade(score: number): AuditResult['grade'] {
  if (score >= 92) return 'A+';
  if (score >= 84) return 'A';
  if (score >= 76) return 'B+';
  if (score >= 66) return 'B';
  if (score >= 52) return 'C';
  return 'D';
}

function extractAudienceShort(audience: string): string {
  const cleaned = audience.trim();
  if (!cleaned) return 'growth-focused teams';
  const words = cleaned.split(/\s+/).slice(0, 5).join(' ');
  return words.charAt(0).toLowerCase() + words.slice(1);
}

function extractTopicNoun(input: CopyInput): string {
  const combined = `${input.headline} ${input.subheadline}`.toLowerCase();
  if (combined.includes('chair') || combined.includes('lumbar')) return 'ergonomic seating';
  if (combined.includes('ad spend') || combined.includes('cpa') || combined.includes('ltv')) {
    return 'ad spend attribution';
  }
  if (combined.includes('workflow') || combined.includes('platform') || combined.includes('dashboard')) {
    return 'team operations';
  }
  const headlineWords = input.headline
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 4 && !JARGON_WORDS.has(w.toLowerCase()));
  return headlineWords.slice(0, 2).join(' ').toLowerCase() || 'your workflow';
}

function generateVariants(input: CopyInput, overallScore: number): CopyVariant[] {
  const audience = extractAudienceShort(input.targetAudience);
  const topic = extractTopicNoun(input);
  const liftBase = overallScore < 65 ? 24 : overallScore < 80 ? 15 : 8;

  if (input.channel === 'meta_ad') {
    return [
      {
        id: 'var-benefit',
        angle: 'benefit',
        angleLabel: 'Benefit-Led',
        badgeText: 'Highest Direct-Response Intent',
        headline: `Cut Wasted Spend by 38% and Scale Winning ${topic.charAt(0).toUpperCase() + topic.slice(1)} in 4 Minutes`,
        subheadline: `Built for ${audience}: pinpoint high-LTV creatives automatically so every dollar compounds before peak season.`,
        cta: 'Get My Free 4-Min Audit',
        projectedLift: `+${liftBase + 6}% est. CTR`,
        whyItWorks:
          'Leads immediately with a quantified outcome, names the ICP, and pairs a low-friction timeframe with a first-person CTA.',
      },
      {
        id: 'var-curiosity',
        angle: 'curiosity',
        angleLabel: 'Curiosity / Hook',
        badgeText: 'Thumb-Stopper',
        headline: `Why 38% of Your ${topic.charAt(0).toUpperCase() + topic.slice(1)} Budget Disappears Before Checkout`,
        subheadline: `Most teams optimize for cheap clicks instead of 30-day LTV. See the exact creative leaks hiding in your account today.`,
        cta: 'Reveal My Hidden Leaks',
        projectedLift: `+${liftBase + 3}% est. thumbstop`,
        whyItWorks:
          'Opens an information gap around an invisible budget leak, triggering loss aversion without sounding clickbaity.',
      },
      {
        id: 'var-social',
        angle: 'social_proof',
        angleLabel: 'Social-Proof',
        badgeText: 'Trust Accelerator',
        headline: `How 2,400+ Growth Teams Cut CPA by 31% Without Adding New Ad Spend`,
        subheadline: `Trusted by ${audience} to turn messy campaign data into clear scale-or-kill decisions in under 4 minutes.`,
        cta: 'See How Teams Scale',
        projectedLift: `+${liftBase + 4}% est. CVR`,
        whyItWorks:
          'Anchors credibility in specific peer adoption (2,400+ teams) and removes the biggest objection (needing more budget).',
      },
    ];
  }

  if (input.channel === 'ecommerce') {
    return [
      {
        id: 'var-benefit',
        angle: 'benefit',
        angleLabel: 'Benefit-Led',
        badgeText: 'Outcome-First',
        headline: `Work 8+ Hours Pain-Free with Dynamic Lumbar Support Built for Deep Focus`,
        subheadline: `Breathable cooling mesh and precision-molded spine alignment for ${audience}—backed by a 60-day risk-free home trial.`,
        cta: 'Claim My 60-Day Trial',
        projectedLift: `+${liftBase + 7}% est. Add-to-Cart`,
        whyItWorks:
          'Replaces generic product specs with the emotional outcome (pain-free 8-hour focus) and neutralizes purchase anxiety with a trial.',
      },
      {
        id: 'var-curiosity',
        angle: 'curiosity',
        angleLabel: 'Curiosity / Hook',
        badgeText: 'Pattern Interrupt',
        headline: `Why Your 3 PM Back Ache Isn’t Your Posture—It’s Your Chair’s Static Frame`,
        subheadline: `Traditional chairs lock your lower back in place. Discover the adaptive mesh frame engineered specifically for ${audience}.`,
        cta: 'See the Adaptive Frame',
        projectedLift: `+${liftBase + 3}% est. scroll depth`,
        whyItWorks:
          'Reframes a daily frustration into a diagnosable product flaw, making the reader curious about the mechanism.',
      },
      {
        id: 'var-social',
        angle: 'social_proof',
        angleLabel: 'Social-Proof',
        badgeText: 'High Trust',
        headline: `Rated 4.9/5 by 11,000+ Remote Engineers Who Refused to Settle for Stiff Chairs`,
        subheadline: `Free 2-day US shipping, 10-year frame warranty, and 4 studio finishes designed for all-day ${topic}.`,
        cta: 'Choose My Studio Finish',
        projectedLift: `+${liftBase + 5}% est. checkout CVR`,
        whyItWorks:
          'Uses specific peer validation and concrete risk-reversals (2-day shipping, 10-year warranty) right above the fold.',
      },
    ];
  }

  return [
    {
      id: 'var-benefit',
      angle: 'benefit',
      angleLabel: 'Benefit-Led',
      badgeText: 'Clarity + ROI',
      headline: `Reclaim 11 Hours a Week on ${topic.charAt(0).toUpperCase() + topic.slice(1)}—Without Adding Headcount`,
      subheadline: `Give ${audience} one live workspace that replaces scattered spreadsheets and automates handoffs in under 10 minutes.`,
      cta: 'Start My Free 14-Day Trial',
      projectedLift: `+${liftBase + 8}% est. demo/trial CVR`,
      whyItWorks:
        'Strips out corporate jargon, quantifies weekly time savings, and uses a first-person, low-friction CTA.',
    },
    {
      id: 'var-curiosity',
      angle: 'curiosity',
      angleLabel: 'Curiosity / Hook',
      badgeText: 'Diagnostic Hook',
      headline: `The Hidden Bottleneck Costing High-Growth Ops Teams 22% of Their Sprint Velocity`,
      subheadline: `Before you buy another dashboard, see how top ${audience} automate repetitive approvals without custom engineering.`,
      cta: 'Run My Free Workflow Audit',
      projectedLift: `+${liftBase + 4}% est. engagement`,
      whyItWorks:
        'Challenges the status quo ("another dashboard") and invites the buyer into a self-diagnostic action.',
    },
    {
      id: 'var-social',
      angle: 'social_proof',
      angleLabel: 'Social-Proof',
      badgeText: 'Enterprise Proof',
      headline: `Why 600+ Scaling Operations Leaders Switched Their Core ${topic.charAt(0).toUpperCase() + topic.slice(1)} Here`,
      subheadline: `Built for ${audience} who need SOC2-ready automation, instant Slack sync, and measurable ROI in week one.`,
      cta: 'See Live Customer Results',
      projectedLift: `+${liftBase + 5}% est. qualified pipeline`,
      whyItWorks:
        'De-risks the B2B buying committee with peer proof, compliance signals, and a concrete week-one time-to-value promise.',
    },
  ];
}

export function analyzeCopy(input: CopyInput): AuditResult {
  const headline = input.headline.trim();
  const subheadline = input.subheadline.trim();
  const cta = input.cta.trim();
  const combinedCopy = [headline, subheadline, cta].filter(Boolean).join('. ');

  const readability = calculateReadability(combinedCopy);
  const tokens = tokenizeLower(`${headline} ${subheadline}`);
  const ctaTokens = tokenizeLower(cta);
  const headlineWords = tokenizeLower(headline);

  // 1. Clarity score (penalize corporate jargon, overly long headlines, reward specificity/numbers)
  const jargonHits = tokens.filter((t) => JARGON_WORDS.has(t));
  const hasNumber = /\d+%?|\$\d+/.test(`${headline} ${subheadline}`);
  const idealHeadlineLength = headlineWords.length >= 5 && headlineWords.length <= 13;
  let clarityScore = 72;
  clarityScore -= jargonHits.length * 11;
  if (idealHeadlineLength) clarityScore += 12;
  else if (headlineWords.length > 16 || headlineWords.length < 4) clarityScore -= 12;
  if (hasNumber) clarityScore += 10;
  if (subheadline.length >= 45 && subheadline.length <= 190) clarityScore += 6;
  else clarityScore -= 8;
  clarityScore = clampScore(clarityScore);

  // 2. Urgency score (urgency triggers, loss-aversion, timeframes)
  const lowerCombined = `${headline} ${subheadline} ${cta}`.toLowerCase();
  let urgencyHits = 0;
  for (const term of URGENCY_WORDS) {
    if (lowerCombined.includes(term)) urgencyHits += 1;
  }
  const hasTimeframe = /\b(\d+\s?(min|mins|minutes|sec|seconds|hours|days|weeks)|today|now|q[1-4])\b/i.test(
    lowerCombined
  );
  let urgencyScore = 38 + urgencyHits * 13 + (hasTimeframe ? 14 : 0);
  urgencyScore = clampScore(urgencyScore);

  // 3. Benefit-Focus score ("you/your" vs "we/our", benefit words, audience alignment)
  const youCount = tokens.filter((t) => t === 'you' || t === 'your' || t === 'my').length;
  const weCount = tokens.filter((t) => t === 'we' || t === 'our' || t === 'us').length;
  const benefitHits = tokens.filter((t) => BENEFIT_WORDS.has(t)).length;
  let benefitScore = 54 + benefitHits * 9 + youCount * 7 - weCount * 10;
  if (hasNumber) benefitScore += 8;
  benefitScore = clampScore(benefitScore);

  // 4. Readability score (derived directly from Flesch-Kincaid Reading Ease + avg word length)
  let readabilityScore = readability.fleschKincaidEase;
  if (readability.fleschKincaidEase >= 60 && readability.fleschKincaidEase <= 88) {
    readabilityScore = Math.min(96, readability.fleschKincaidEase + 14);
  } else if (readability.fleschKincaidEase < 45) {
    readabilityScore = Math.max(22, readability.fleschKincaidEase + 8);
  }
  if (readability.avgWordLength > 6.2) readabilityScore -= 10;
  readabilityScore = clampScore(readabilityScore);

  // 5. CTA Strength score (action verb, first-person/value word, length 2-6 words, penalize generic CTAs)
  const lowerCta = cta.toLowerCase();
  const isWeakCta = WEAK_CTAS.has(lowerCta);
  const startsWithStrongVerb = ctaTokens.length > 0 && STRONG_CTA_VERBS.has(ctaTokens[0]);
  const hasFirstPerson = /\b(my|me)\b/i.test(cta);
  const hasValueCue = /\b(free|audit|trial|instant|now|plan|report|demo|finish|leaks|results)\b/i.test(cta);
  let ctaScore = 52;
  if (isWeakCta) ctaScore -= 30;
  if (startsWithStrongVerb) ctaScore += 18;
  if (hasFirstPerson) ctaScore += 12;
  if (hasValueCue) ctaScore += 14;
  if (ctaTokens.length >= 2 && ctaTokens.length <= 6) ctaScore += 8;
  else ctaScore -= 10;
  ctaScore = clampScore(ctaScore);

  // Weighted overall conversion score
  const overallScore = clampScore(
    clarityScore * 0.25 +
      benefitScore * 0.25 +
      ctaScore * 0.2 +
      readabilityScore * 0.15 +
      urgencyScore * 0.15
  );

  const grade = computeGrade(overallScore);

  const subScores: SubScoreDetail[] = [
    {
      key: 'clarity',
      label: 'Clarity & Specificity',
      score: clarityScore,
      rationale:
        jargonHits.length > 0
          ? `Detected ${jargonHits.length} corporate buzzword(s) (${jargonHits.slice(0, 3).join(', ')}) that dilute instant comprehension.`
          : hasNumber
            ? 'Concrete numbers anchor the value proposition quickly.'
            : 'Headline structure is clean, though adding a specific metric would sharpen proof.',
      suggestion:
        jargonHits.length > 0
          ? `Replace vague terms like "${jargonHits[0]}" with a measurable before/after outcome.`
          : 'Add a concrete number, timeframe, or named ICP to pass the 5-second squint test.',
    },
    {
      key: 'benefitFocus',
      label: 'Benefit-Focus',
      score: benefitScore,
      rationale:
        weCount > youCount
          ? `Copy is company-centric (${weCount} "we/our" vs ${youCount} "you/your" references).`
          : `Good customer orientation with ${benefitHits} outcome-oriented signal word(s).`,
      suggestion:
        weCount > youCount
          ? 'Flip "We/Our" statements into direct "You get..." buyer outcomes.'
          : 'Pair each feature mention with the exact pain it removes for the reader.',
    },
    {
      key: 'ctaStrength',
      label: 'CTA Strength',
      score: ctaScore,
      rationale: isWeakCta
        ? `"${cta}" is a high-friction generic CTA that signals effort instead of value.`
        : startsWithStrongVerb
          ? `Action-oriented CTA ("${cta}") communicates momentum.`
          : 'CTA can be sharpened with a stronger verb and explicit payoff.',
      suggestion:
        'Use a 3–5 word first-person value CTA (e.g., "Get My Free Audit" or "Start My 14-Day Trial").',
    },
    {
      key: 'readability',
      label: 'Readability (Flesch-Kincaid)',
      score: readabilityScore,
      rationale: `Flesch Reading Ease is ${readability.fleschKincaidEase} (Grade ${readability.gradeLevel}, avg word length ${readability.avgWordLength} chars).`,
      suggestion:
        readability.fleschKincaidEase < 60
          ? 'Shorten multi-syllable words and split dense clauses so mobile skimmers absorb it in 3 seconds.'
          : 'Reading cadence is crisp and mobile-friendly—preserve short rhythmic phrasing.',
    },
    {
      key: 'urgency',
      label: 'Urgency & Momentum',
      score: urgencyScore,
      rationale:
        urgencyHits >= 2
          ? 'Strong time-bound or loss-aversion framing motivates immediate action.'
          : 'Low immediate urgency—visitors may bookmark and bounce without a reason to act now.',
      suggestion:
        'Introduce a fast time-to-value cue ("in 4 minutes", "before Q4") or risk-free trial window.',
    },
  ];

  const strengths: string[] = [];
  const frictionPoints: string[] = [];

  if (clarityScore >= 75) strengths.push('Passes the 5-second clarity check with scannable framing.');
  else frictionPoints.push('Headline clarity is dragged down by abstract phrasing or missing specifics.');

  if (benefitScore >= 72) strengths.push('Speaks directly to buyer outcomes rather than internal features.');
  else frictionPoints.push('Reads more like a feature spec than an outcome the buyer craves.');

  if (ctaScore >= 75) strengths.push(`CTA ("${cta}") sets a clear, low-friction next step.`);
  else frictionPoints.push(`CTA ("${cta}") lacks value specificity and leaves clicks on the table.`);

  if (readability.fleschKincaidEase >= 60) {
    strengths.push(`Strong mobile readability (Flesch-Kincaid ${readability.fleschKincaidEase}).`);
  } else {
    frictionPoints.push(
      `Dense copy (Grade ${readability.gradeLevel}) increases cognitive load on mobile screens.`
    );
  }

  if (urgencyScore < 60) {
    frictionPoints.push('Missing a concrete time-to-value or cost-of-inaction trigger.');
  } else {
    strengths.push('Effective momentum cues encourage immediate clicks.');
  }

  const verdict =
    overallScore >= 84
      ? 'High-Converting Ready — Ready for A/B Scale'
      : overallScore >= 68
        ? 'Solid Foundation — Unlock 15–25% More Lift with Sharper Proof'
        : 'High Conversion Friction — Rewrite Before Sending Paid Traffic';

  const summaryStreamText = [
    `[CopyLens Audit Complete — Overall Score: ${overallScore}/100 (${grade})]`,
    `Readability checks in at Flesch-Kincaid ${readability.fleschKincaidEase} (${readability.readingLevelLabel}) across ${readability.wordCount} words.`,
    frictionPoints[0]
      ? `Primary bottleneck: ${frictionPoints[0]}`
      : 'No critical structural blockers detected.',
    `Recommended next move: Test the Benefit-Led and Social-Proof variants below against your current control to validate CTR and downstream conversion lift for ${extractAudienceShort(input.targetAudience)}.`,
  ].join(' ');

  return {
    id: `audit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    engineMode: 'local_nlp',
    overallScore,
    grade,
    verdict,
    summaryStreamText,
    subScores,
    readability,
    diagnostics: {
      strengths,
      frictionPoints,
    },
    variants: generateVariants(input, overallScore),
    input: { ...input },
  };
}

/**
 * Word-level Longest Common Subsequence (LCS) diff for clean side-by-side variant highlights.
 */
export function computeWordDiff(original: string, rewritten: string): DiffSegment[] {
  const a = original.trim().split(/\s+/).filter(Boolean);
  const b = rewritten.trim().split(/\s+/).filter(Boolean);

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i].toLowerCase() === b[j].toLowerCase()) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const segments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (a[i].toLowerCase() === b[j].toLowerCase()) {
      segments.push({ text: b[j], type: 'unchanged' });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      segments.push({ text: a[i], type: 'removed' });
      i++;
    } else {
      segments.push({ text: b[j], type: 'added' });
      j++;
    }
  }

  while (i < m) {
    segments.push({ text: a[i], type: 'removed' });
    i++;
  }
  while (j < n) {
    segments.push({ text: b[j], type: 'added' });
    j++;
  }

  return segments;
}

/**
 * Optional client-side BYOK LLM enhancement (OpenAI or Gemini).
 * Runs entirely in the browser if enabled; gracefully falls back to deterministic local NLP audit.
 */
export async function analyzeCopyWithOptionalByok(
  input: CopyInput,
  byok: ByokSettings
): Promise<AuditResult> {
  const baseline = analyzeCopy(input);

  if (!byok.enabled || !byok.apiKey.trim()) {
    return baseline;
  }

  const prompt = `You are a senior conversion copywriter. Given this marketing copy:
Headline: ${input.headline}
Subheadline: ${input.subheadline}
CTA: ${input.cta}
Audience: ${input.targetAudience}
Channel: ${input.channel}

Return a concise 2-sentence executive critique focused on conversion friction and one concrete rewrite tip. Plain text only.`;

  try {
    if (byok.provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${byok.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: byok.model || 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 180,
        }),
      });

      if (!response.ok) return baseline;
      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const llmText = data.choices?.[0]?.message?.content?.trim();
      if (!llmText) return baseline;

      return {
        ...baseline,
        engineMode: 'byok_openai',
        summaryStreamText: `[Live OpenAI BYOK Audit — Score: ${baseline.overallScore}/100 (${baseline.grade})] ${llmText}`,
      };
    }

    if (byok.provider === 'gemini') {
      const model = byok.model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(byok.apiKey.trim())}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      if (!response.ok) return baseline;
      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const llmText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!llmText) return baseline;

      return {
        ...baseline,
        engineMode: 'byok_gemini',
        summaryStreamText: `[Live Gemini BYOK Audit — Score: ${baseline.overallScore}/100 (${baseline.grade})] ${llmText}`,
      };
    }
  } catch {
    return baseline;
  }

  return baseline;
}
