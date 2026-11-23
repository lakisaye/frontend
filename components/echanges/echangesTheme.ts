import type { ExchangeCommunity, MemberRole, PresenceStatus } from '@/data/echangesData';

export type ExchangeTheme = 'dark' | 'light';

export const COMMUNITY_TONE_CLASSES: Record<ExchangeCommunity['tone'], string> = {
  blue: 'bg-blue-600 text-white',
  orange: 'bg-orange-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  slate: 'bg-slate-700 text-white',
  indigo: 'bg-indigo-600 text-white',
};

export const PRESENCE_META: Record<
  PresenceStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  online: {
    label: 'En ligne',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-400',
  },
  idle: {
    label: 'Absent',
    dotClass: 'bg-amber-400',
    textClass: 'text-amber-400',
  },
  dnd: {
    label: 'Ne pas déranger',
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-400',
  },
  offline: {
    label: 'Hors ligne',
    dotClass: 'bg-slate-500',
    textClass: 'text-slate-400',
  },
};

export const ROLE_META: Record<MemberRole, { label: string; darkClass: string; lightClass: string }> = {
  Administrateur: {
    label: 'Administrateur',
    darkClass: 'text-orange-400',
    lightClass: 'text-orange-700',
  },
  Modérateur: {
    label: 'Modérateur',
    darkClass: 'text-blue-400',
    lightClass: 'text-blue-700',
  },
  Membre: {
    label: 'Membre',
    darkClass: 'text-slate-400',
    lightClass: 'text-slate-500',
  },
};

export function getThemeTokens(theme: ExchangeTheme) {
  const isDark = theme === 'dark';
  return {
    isDark,
    railBg: isDark ? 'bg-[#111318] border-[#23262f]' : 'bg-slate-100 border-slate-200',
    sidebarBg: isDark ? 'bg-[#181a20] border-[#262a34]' : 'bg-slate-50 border-slate-200',
    mainBg: isDark ? 'bg-[#1f222a]' : 'bg-white',
    surfaceElevated: isDark ? 'bg-[#262a34] border-[#323744]' : 'bg-white border-slate-200',
    surfaceSubtle: isDark ? 'bg-[#181a20] border-[#2a2e39]' : 'bg-slate-50 border-slate-200',
    inputBg: isDark
      ? 'bg-[#2a2e39] border-[#373c4a] text-slate-100 placeholder:text-slate-400'
      : 'bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-500',
    textPrimary: isDark ? 'text-slate-100' : 'text-slate-900',
    textSecondary: isDark ? 'text-slate-300' : 'text-slate-700',
    textMuted: isDark ? 'text-slate-400' : 'text-slate-500',
    borderHairline: isDark ? 'border-[#2b2f3a]' : 'border-slate-200',
    hoverRow: isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-slate-100',
    activeRow: isDark ? 'bg-[#313643] text-white' : 'bg-blue-50 text-blue-800',
    modalBg: isDark
      ? 'bg-[#1c1f26] border-[#2e3340] text-slate-100'
      : 'bg-white border-slate-200 text-slate-900',
    accentText: isDark ? 'text-blue-400' : 'text-blue-700',
    accentSoftBtn: isDark
      ? 'border-blue-500/30 bg-blue-600/15 text-blue-400 hover:bg-blue-600/25'
      : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100',
    reactionActive: isDark
      ? 'border-blue-500/60 bg-blue-600/20 text-blue-300'
      : 'border-blue-300 bg-blue-50 text-blue-800',
    dangerText: isDark ? 'text-rose-400' : 'text-rose-600',
    dangerSoftBtn: isDark
      ? 'border-rose-500/40 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25'
      : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
    emeraldText: isDark ? 'text-emerald-400' : 'text-emerald-700',
    amberText: isDark ? 'text-amber-400' : 'text-amber-600',
  };
}
