'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Github,
  KeyRound,
  Lock,
  Mail,
  UserPlus,
} from 'lucide-react';
import { AuthShell, type QuickProfileOption } from '@/components/auth/AuthShell';
import { navigateTo, saveAuthDraft } from '@/components/auth/authHelpers';

/**
 * Page Connexion (/login) — Design social humain inspiré de Facebook,
 * avec connexions récentes, champs épurés, OAuth et création de compte mise en avant.
 */
export default function LoginPage() {
  const [identifier, setIdentifier] = useState('jonas@kivutech.dev');
  const [password, setPassword] = useState('Sangisa2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [require2faSimulation, setRequire2faSimulation] = useState(false);
  const [selectedProfileName, setSelectedProfileName] = useState<string>('Jonas');
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleQuickProfile = (profile: QuickProfileOption) => {
    setIdentifier(profile.email);
    setSelectedProfileName(profile.firstName);
    setError(null);
    setStatusMessage(
      `Profil de ${profile.name} sélectionné. Vous pouvez vous connecter directement.`,
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!identifier.trim()) {
      setError('Veuillez saisir votre adresse e-mail ou votre pseudonyme.');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setSubmitting(true);
    saveAuthDraft({ email: identifier.trim() });

    setTimeout(() => {
      setSubmitting(false);
      if (require2faSimulation) {
        navigateTo('/verify-2fa');
      } else {
        setStatusMessage('Heureux de vous retrouver ! Ouverture de votre fil Sangisa...');
        setTimeout(() => navigateTo('/home'), 600);
      }
    }, 350);
  };

  const handleOAuthSimulation = (provider: 'GitHub' | 'Google') => {
    setError(null);
    setStatusMessage(`Connexion via ${provider} réussie. Redirection en cours...`);
    setTimeout(() => navigateTo('/home'), 700);
  };

  return (
    <AuthShell
      activePath="/login"
      asideTitle="Avec Sangisa, partagez et construisez avec des personnes qui vous ressemblent."
      asideSubtitle="Retrouvez vos discussions, vos communautés, vos projets et les opportunités partagées chaque jour par vos pairs."
      onQuickSelectProfile={handleQuickProfile}
      selectedQuickEmail={identifier}
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="text-center sm:text-left">
          <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            {selectedProfileName
              ? `Heureux de vous revoir, ${selectedProfileName}`
              : 'Se connecter à Sangisa'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Entrez vos identifiants pour retrouver votre réseau et vos échanges.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label
              htmlFor="login-identifier"
              className="sr-only"
            >
              Adresse e-mail ou pseudonyme
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setSelectedProfileName('');
                }}
                placeholder="Adresse e-mail ou pseudonyme"
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-shadow focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="sr-only">
              Mot de passe
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-shadow focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                }
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <label className="flex items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Rester connecté</span>
            </label>

            <label className="flex items-center gap-1.5 text-slate-500">
              <input
                type="checkbox"
                checked={require2faSimulation}
                onChange={(e) => setRequire2faSimulation(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <KeyRound className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Tester la 2FA</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-blue-600 px-5 py-3 text-[15px] font-bold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>

          <div className="pt-1 text-center">
            <a
              href="/forgot-password"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Mot de passe oublié ?
            </a>
          </div>
        </form>

        {/* Séparateur social */}
        <div className="my-5 border-t border-slate-200" />

        {/* Bouton vert humain façon réseau social pour créer un compte */}
        <div className="text-center">
          <a
            href="/register"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 sm:w-auto sm:px-7"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Créer un nouveau compte</span>
          </a>
        </div>

        {/* Connexion rapide OAuth */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2.5 text-center text-[11px] font-medium text-slate-400">
            Ou continuer en un clic avec
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuthSimulation('Google')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 font-display text-[10px] font-bold text-white"
              >
                G
              </span>
              <span>Google</span>
            </button>
            <button
              type="button"
              onClick={() => handleOAuthSimulation('GitHub')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
            </button>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
