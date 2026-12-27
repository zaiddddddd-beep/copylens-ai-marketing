'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AuditHistory } from '@/components/AuditHistory';
import { AuthModal } from '@/components/AuthModal';
import { ByokModal } from '@/components/ByokModal';
import { CopyGrader } from '@/components/CopyGrader';
import { Header, type ActiveTab } from '@/components/Header';
import { LeadCaptureModal } from '@/components/LeadCaptureModal';
import { UtmBuilder } from '@/components/UtmBuilder';
import { analyzeCopy, COPY_PRESETS } from '@/lib/copyAnalyzer';
import {
  DEFAULT_BYOK_SETTINGS,
  DEMO_USERS,
  loadActiveUser,
  loadByokSettings,
  loadSavedAudits,
  loadSavedUtms,
  saveActiveUser,
  saveAuditsList,
  saveByokSettings,
  saveUtmsList,
} from '@/lib/storage';
import type {
  AuditResult,
  ByokSettings,
  CopyInput,
  DemoUser,
  SavedAudit,
  SavedUtm,
} from '@/types/copylens';

export default function CopyLensAppPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('grader');
  const [activeUser, setActiveUser] = useState<DemoUser>(DEMO_USERS[0]);
  const [byokSettings, setByokSettings] =
    useState<ByokSettings>(DEFAULT_BYOK_SETTINGS);

  const [copyInput, setCopyInput] = useState<CopyInput>({
    headline: COPY_PRESETS[0].headline,
    subheadline: COPY_PRESETS[0].subheadline,
    cta: COPY_PRESETS[0].cta,
    targetAudience: COPY_PRESETS[0].targetAudience,
    channel: COPY_PRESETS[0].channel,
  });

  const [currentAudit, setCurrentAudit] = useState<AuditResult | null>(() =>
    analyzeCopy({
      headline: COPY_PRESETS[0].headline,
      subheadline: COPY_PRESETS[0].subheadline,
      cta: COPY_PRESETS[0].cta,
      targetAudience: COPY_PRESETS[0].targetAudience,
      channel: COPY_PRESETS[0].channel,
    })
  );

  const [allAudits, setAllAudits] = useState<SavedAudit[]>([]);
  const [allUtms, setAllUtms] = useState<SavedUtm[]>([]);

  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isByokModalOpen, setIsByokModalOpen] = useState(false);

  // Hydrate client-side state from localStorage
  useEffect(() => {
    setActiveUser(loadActiveUser());
    setByokSettings(loadByokSettings());
    setAllAudits(loadSavedAudits());
    setAllUtms(loadSavedUtms());
  }, []);

  const workspaceAudits = useMemo(
    () => allAudits.filter((item) => item.workspaceId === activeUser.id),
    [allAudits, activeUser.id]
  );

  const workspaceUtms = useMemo(
    () => allUtms.filter((item) => item.workspaceId === activeUser.id),
    [allUtms, activeUser.id]
  );

  const isCurrentAuditSaved = useMemo(() => {
    if (!currentAudit) return false;
    return workspaceAudits.some((item) => item.audit.id === currentAudit.id);
  }, [currentAudit, workspaceAudits]);

  const handleSelectUser = (user: DemoUser) => {
    setActiveUser(user);
    saveActiveUser(user);
  };

  const handleSaveByok = (settings: ByokSettings) => {
    setByokSettings(settings);
    saveByokSettings(settings);
  };

  const handleSaveAudit = (result: AuditResult) => {
    if (allAudits.some((item) => item.audit.id === result.id)) return;
    const entry: SavedAudit = {
      id: `saved_${Date.now().toString(36)}`,
      workspaceId: activeUser.id,
      title: result.input.headline.slice(0, 64),
      savedAt: new Date().toISOString(),
      audit: result,
    };
    const next = [entry, ...allAudits];
    setAllAudits(next);
    saveAuditsList(next);
  };

  const handleLoadAudit = (saved: SavedAudit) => {
    setCopyInput({ ...saved.audit.input });
    setCurrentAudit(saved.audit);
    setActiveTab('grader');
  };

  const handleDeleteAudit = (id: string) => {
    const next = allAudits.filter((item) => item.id !== id);
    setAllAudits(next);
    saveAuditsList(next);
  };

  const handleSaveUtm = (
    utm: Omit<SavedUtm, 'id' | 'workspaceId' | 'createdAt'>
  ) => {
    const entry: SavedUtm = {
      ...utm,
      id: `utm_${Date.now().toString(36)}`,
      workspaceId: activeUser.id,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...allUtms];
    setAllUtms(next);
    saveUtmsList(next);
  };

  const handleDeleteUtm = (id: string) => {
    const next = allUtms.filter((item) => item.id !== id);
    setAllUtms(next);
    saveUtmsList(next);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activeUser={activeUser}
        auditCount={workspaceAudits.length}
        byokSettings={byokSettings}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenByok={() => setIsByokModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Compact Hero Banner */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-indigo-600">
              AI Conversion Intelligence &middot; 100% Client-Side Static Micro-SaaS
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {activeTab === 'grader' && 'Landing Page & Ad-Copy Grader'}
              {activeTab === 'utm' && 'Campaign UTM Builder & QR Studio'}
              {activeTab === 'history' && 'Workspace Audit Archive'}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono">
              Workspace: <strong className="text-slate-900">{activeUser.workspaceName}</strong>
            </span>
          </div>
        </div>

        {activeTab === 'grader' && (
          <CopyGrader
            input={copyInput}
            onInputChange={setCopyInput}
            audit={currentAudit}
            onAuditComplete={setCurrentAudit}
            onSaveAudit={handleSaveAudit}
            isCurrentAuditSaved={isCurrentAuditSaved}
            onOpenLeadModal={() => setIsLeadModalOpen(true)}
            byokSettings={byokSettings}
          />
        )}

        {activeTab === 'utm' && (
          <UtmBuilder
            savedUtms={workspaceUtms}
            onSaveUtm={handleSaveUtm}
            onDeleteUtm={handleDeleteUtm}
          />
        )}

        {activeTab === 'history' && (
          <AuditHistory
            audits={workspaceAudits}
            workspaceName={activeUser.workspaceName}
            onLoadAudit={handleLoadAudit}
            onDeleteAudit={handleDeleteAudit}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200/80 bg-white/80 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            <strong>CopyLens AI</strong> &mdash; Interactive MarTech Micro-SaaS
            &amp; Lead-Magnet Prototype
          </span>
          <span className="font-mono text-[11px]">
            Next.js 15 Static Export &middot; Flesch-Kincaid NLP &middot;
            HubSpot/Zapier Webhook Simulator
          </span>
        </div>
      </footer>

      {/* Modals */}
      <LeadCaptureModal
        isOpen={isLeadModalOpen}
        onClose={() => setIsLeadModalOpen(false)}
        audit={currentAudit}
        defaultName={activeUser.name}
        defaultEmail={activeUser.email}
      />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        activeUser={activeUser}
        onSelectUser={handleSelectUser}
      />
      <ByokModal
        isOpen={isByokModalOpen}
        onClose={() => setIsByokModalOpen(false)}
        settings={byokSettings}
        onSave={handleSaveByok}
      />
    </div>
  );
}
