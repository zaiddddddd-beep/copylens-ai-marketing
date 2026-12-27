import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CopyGrader } from '@/components/CopyGrader';
import { COPY_PRESETS } from '@/lib/copyAnalyzer';
import { DEFAULT_BYOK_SETTINGS } from '@/lib/storage';
import type { AuditResult, CopyInput } from '@/types/copylens';

function GraderTestHarness() {
  const [input, setInput] = useState<CopyInput>({
    headline: '',
    subheadline: '',
    cta: '',
    targetAudience: '',
    channel: 'landing_page',
  });
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <CopyGrader
      input={input}
      onInputChange={setInput}
      audit={audit}
      onAuditComplete={(res) => {
        setAudit(res);
        setSaved(false);
      }}
      onSaveAudit={() => setSaved(true)}
      isCurrentAuditSaved={saved}
      onOpenLeadModal={vi.fn()}
      byokSettings={DEFAULT_BYOK_SETTINGS}
    />
  );
}

describe('CopyGrader UI Interaction & Preset Loading', () => {
  it('loads a realistic preset on click and runs a live conversion audit', async () => {
    render(<GraderTestHarness />);

    // Initially shows empty state
    expect(
      screen.getByText(/Ready to Grade Your Conversion Copy/i)
    ).toBeInTheDocument();

    // Click the "Meta Paid Ad" preset
    fireEvent.click(screen.getByRole('button', { name: /Meta Paid Ad/i }));

    const headlineInput = screen.getByLabelText(/^Headline/i) as HTMLInputElement;
    expect(headlineInput.value).toBe(COPY_PRESETS[1].headline);

    // Submit form to grade copy
    fireEvent.click(
      screen.getByRole('button', { name: /Grade Copy & Generate 3 Variants/i })
    );

    // Score gauge and 3 variants appear
    await waitFor(() => {
      expect(screen.getByTestId('overall-score-value')).toBeInTheDocument();
    });

    expect(screen.getByText(/Benefit-Led/i)).toBeInTheDocument();
    expect(screen.getByText(/Curiosity \/ Hook/i)).toBeInTheDocument();
    expect(screen.getByText(/Social-Proof/i)).toBeInTheDocument();

    // Diff highlight toggle works
    const diffButton = screen.getByRole('button', {
      name: /Diff Highlights: ON/i,
    });
    fireEvent.click(diffButton);
    expect(
      screen.getByRole('button', { name: /Diff Highlights: OFF/i })
    ).toBeInTheDocument();

    // Save Audit button toggles state
    const saveButton = screen.getByRole('button', { name: /Save Audit/i });
    fireEvent.click(saveButton);
    expect(
      screen.getByRole('button', { name: /Saved to History/i })
    ).toBeInTheDocument();
  });

  it('shows validation alert when attempting to audit empty headline/CTA', () => {
    render(<GraderTestHarness />);
    fireEvent.click(
      screen.getByRole('button', { name: /Grade Copy & Generate 3 Variants/i })
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Please enter at least a headline and CTA/i
    );
  });
});
