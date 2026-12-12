'use client';

/**
 * Navigation vers une autre page.
 *
 * Hérité de l'ancien routeur Vite : un simple pushState changeait l'URL sans que
 * Next.js affiche la page. On fait désormais une vraie navigation.
 * Dans un composant, préférer `useRouter()` de next/navigation.
 */
export function navigateTo(path: string) {
  if (typeof window === 'undefined') return;
  window.location.assign(path);
}

const AUTH_DRAFT_KEY = 'sangisa_auth_draft_v1';

export interface AuthDraftState {
  email?: string;
  fullName?: string;
  handle?: string;
  role?: string;
}

export function saveAuthDraft(partial: AuthDraftState) {
  if (typeof window === 'undefined') return;
  try {
    const current = loadAuthDraft();
    window.sessionStorage.setItem(
      AUTH_DRAFT_KEY,
      JSON.stringify({ ...current, ...partial }),
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadAuthDraft(): AuthDraftState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(AUTH_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as AuthDraftState) : {};
  } catch {
    return {};
  }
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  barClass: string;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length as 0 | 1 | 2 | 3 | 4;

  const meta: Record<0 | 1 | 2 | 3 | 4, { label: string; barClass: string }> = {
    0: { label: 'Très faible', barClass: 'bg-slate-200' },
    1: { label: 'Faible', barClass: 'bg-rose-500' },
    2: { label: 'Moyen', barClass: 'bg-amber-500' },
    3: { label: 'Bon', barClass: 'bg-blue-600' },
    4: { label: 'Robuste', barClass: 'bg-emerald-600' },
  };

  return {
    score: passed,
    label: meta[passed].label,
    barClass: meta[passed].barClass,
    checks,
  };
}
