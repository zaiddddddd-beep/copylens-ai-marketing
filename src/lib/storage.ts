import type { ByokSettings, DemoUser, SavedAudit, SavedUtm } from '@/types/copylens';

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'ws_growth_lead',
    name: 'Maya Lin',
    email: 'maya.lin@acme-growth.io',
    role: 'Head of Growth',
    workspaceName: 'Acme Growth Lab',
    avatarInitials: 'ML',
    plan: 'Growth Pro',
  },
  {
    id: 'ws_agency_strategist',
    name: 'Devon Brooks',
    email: 'devon@northstar-agency.co',
    role: 'Paid Media Director',
    workspaceName: 'Northstar Performance',
    avatarInitials: 'DB',
    plan: 'Agency Team',
  },
  {
    id: 'ws_founder_demo',
    name: 'Priya Nair',
    email: 'priya@launchcraft.ai',
    role: 'Solo Founder',
    workspaceName: 'LaunchCraft Studio',
    avatarInitials: 'PN',
    plan: 'Starter Demo',
  },
];

const KEYS = {
  USER: 'copylens_active_user_v1',
  AUDITS: 'copylens_saved_audits_v1',
  UTMS: 'copylens_saved_utms_v1',
  BYOK: 'copylens_byok_settings_v1',
} as const;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadActiveUser(): DemoUser {
  if (!isBrowser()) return DEMO_USERS[0];
  try {
    const raw = window.localStorage.getItem(KEYS.USER);
    if (!raw) return DEMO_USERS[0];
    const parsed = JSON.parse(raw) as DemoUser;
    if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEMO_USERS[0];
}

export function saveActiveUser(user: DemoUser): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.USER, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function loadSavedAudits(): SavedAudit[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEYS.AUDITS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedAudit[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAuditsList(audits: SavedAudit[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.AUDITS, JSON.stringify(audits));
  } catch {
    // ignore storage errors
  }
}

export function loadSavedUtms(): SavedUtm[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEYS.UTMS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedUtm[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUtmsList(utms: SavedUtm[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.UTMS, JSON.stringify(utms));
  } catch {
    // ignore storage errors
  }
}

export const DEFAULT_BYOK_SETTINGS: ByokSettings = {
  enabled: false,
  provider: 'openai',
  apiKey: '',
  model: 'gpt-4o-mini',
};

export function loadByokSettings(): ByokSettings {
  if (!isBrowser()) return DEFAULT_BYOK_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEYS.BYOK);
    if (!raw) return DEFAULT_BYOK_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ByokSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      provider: parsed.provider === 'gemini' ? 'gemini' : 'openai',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model: typeof parsed.model === 'string' && parsed.model ? parsed.model : 'gpt-4o-mini',
    };
  } catch {
    return DEFAULT_BYOK_SETTINGS;
  }
}

export function saveByokSettings(settings: ByokSettings): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.BYOK, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
