'use client';

import React from 'react';
import {
  History,
  KeyRound,
  Link2,
  ScanEye,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { ByokSettings, DemoUser } from '@/types/copylens';

export type ActiveTab = 'grader' | 'utm' | 'history';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  activeUser: DemoUser;
  auditCount: number;
  byokSettings: ByokSettings;
  onOpenAuth: () => void;
  onOpenByok: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  activeUser,
  auditCount,
  byokSettings,
  onOpenAuth,
  onOpenByok,
}: HeaderProps) {
  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'grader',
      label: 'Copy Grader',
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      id: 'utm',
      label: 'UTM Builder',
      icon: <Link2 className="h-4 w-4" />,
    },
    {
      id: 'history',
      label: 'Audit History',
      icon: <History className="h-4 w-4" />,
      badge: auditCount,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <ScanEye className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                CopyLens AI
              </span>
              <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-700 sm:inline-block">
                MarTech Studio
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 md:block">
              Conversion Copy Grader &amp; Campaign Attribution Suite
            </p>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <nav
          aria-label="Primary Workspace Navigation"
          className="order-3 flex w-full items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 sm:order-2 sm:w-auto"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all sm:flex-initial ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: BYOK + Demo Workspace Auth */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenByok}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              byokSettings.enabled && byokSettings.apiKey
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
            title="Configure optional client-side OpenAI or Gemini API key"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {byokSettings.enabled && byokSettings.apiKey
                ? `BYOK: ${byokSettings.provider.toUpperCase()}`
                : 'Local NLP Engine'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
            aria-label="Switch demo workspace or account"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 font-mono text-[11px] font-bold text-white">
              {activeUser.avatarInitials}
            </span>
            <span className="hidden leading-tight lg:block">
              <span className="block font-semibold text-slate-900">
                {activeUser.workspaceName}
              </span>
              <span className="block text-[11px] text-slate-500">
                {activeUser.name} &middot; {activeUser.plan}
              </span>
            </span>
            <UserCheck className="h-3.5 w-3.5 text-slate-400 lg:hidden" />
          </button>
        </div>
      </div>
    </header>
  );
}
