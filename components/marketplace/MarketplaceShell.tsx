'use client';

import Link from "next/link";
import React from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  FolderHeart,
  Info,
  LayoutDashboard,
  Moon,
  Plus,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';

export type MarketplaceSection =
  | 'explore'
  | 'details'
  | 'playground'
  | 'collections'
  | 'my-apis'
  | 'providers'
  | 'publish';

interface MarketplaceShellProps {
  activeSection: MarketplaceSection;
  children: React.ReactNode;
}

export function MarketplaceShell({
  activeSection,
  children,
}: MarketplaceShellProps) {
  const { theme, toggleTheme, toasts, dismissToast, collections, apis, setEditingApiSlug } =
    useMarketplaceStore();

  const myApisCount = apis.filter((a) => a.isOwner).length;

  const navItems: {
    id: MarketplaceSection;
    label: string;
    href: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'explore',
      label: 'Explore APIs',
      href: '/explore',
      icon: <Compass className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'playground',
      label: 'API Playground',
      href: '/explore/playground',
      icon: <Terminal className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'collections',
      label: 'My Collections',
      href: '/explore/collections',
      icon: <FolderHeart className="h-3.5 w-3.5" aria-hidden="true" />,
      count: collections.length,
    },
    {
      id: 'my-apis',
      label: 'My APIs',
      href: '/explore/my-apis',
      icon: <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />,
      count: myApisCount,
    },
    {
      id: 'providers',
      label: 'API Providers',
      href: '/explore/providers',
      icon: <Building2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <div
      className={`${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} min-h-[calc(100vh-4rem)] transition-colors duration-150`}
    >
      {/* Barre secondaire de navigation du module API Marketplace */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Navigation du module API Marketplace"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive =
                activeSection === item.id ||
                (activeSection === 'details' && item.id === 'explore');
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/70 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="font-mono text-[11px] opacity-75 tabular-nums">
                      ({item.count})
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Passer le Marketplace en thème clair'
                  : 'Passer le Marketplace en thème sombre'
              }
              title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span className="hidden sm:inline">Clair</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span className="hidden sm:inline">Sombre</span>
                </>
              )}
            </button>

            <Link
              href="/explore/publish"
              onClick={() => setEditingApiSlug(null)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeSection === 'publish'
                  ? 'bg-blue-800 text-white'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish API</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Contenu principal de l'espace */}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">{children}</div>

      {/* Notifications Toast */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <div className="flex items-center gap-2.5">
                {toast.tone === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Fermer la notification"
                className="rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
