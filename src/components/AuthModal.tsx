'use client';

import React, { useState } from 'react';
import { Check, Plus, UserCheck, X } from 'lucide-react';
import { DEMO_USERS } from '@/lib/storage';
import type { DemoUser } from '@/types/copylens';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeUser: DemoUser;
  onSelectUser: (user: DemoUser) => void;
}

export function AuthModal({
  isOpen,
  onClose,
  activeUser,
  onSelectUser,
}: AuthModalProps) {
  const [customName, setCustomName] = useState('');
  const [customWorkspace, setCustomWorkspace] = useState('');

  if (!isOpen) return null;

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customWorkspace.trim()) return;
    const initials = customName
      .trim()
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);

    const newUser: DemoUser = {
      id: `ws_${Date.now().toString(36)}`,
      name: customName.trim(),
      email: `${customName.trim().toLowerCase().replace(/\s+/g, '.')}@demo.copylens.ai`,
      role: 'Growth Strategist',
      workspaceName: customWorkspace.trim(),
      avatarInitials: initials || 'DU',
      plan: 'Growth Pro',
    };
    onSelectUser(newUser);
    setCustomName('');
    setCustomWorkspace('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-indigo-600" />
            <h2
              id="auth-modal-title"
              className="text-base font-bold text-slate-900"
            >
              Demo Auth &amp; Workspace Switcher
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close workspace switcher"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <p className="text-xs text-slate-500">
            Switch demo workspaces to see isolated saved audits &amp; UTM
            libraries persisted in <code className="font-mono">localStorage</code>{' '}
            (no backend required).
          </p>

          <div className="space-y-2">
            {DEMO_USERS.map((user) => {
              const isSelected = user.id === activeUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => {
                    onSelectUser(user);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/60'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 font-mono text-xs font-bold text-white">
                      {user.avatarInitials}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {user.workspaceName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {user.name} &middot; {user.role} &middot; {user.plan}
                      </p>
                    </div>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-indigo-600" />}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleCreateCustom}
            className="space-y-3 border-t border-slate-100 pt-4"
          >
            <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Or Create Custom Demo Workspace
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Your name"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="text"
                value={customWorkspace}
                onChange={(e) => setCustomWorkspace(e.target.value)}
                placeholder="Workspace name"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Create &amp; Switch Workspace
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
