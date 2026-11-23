'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { loadAuthDraft, navigateTo } from '@/components/auth/authHelpers';

/**
 * Page Vérification d'e-mail (/verify-email) — Code OTP à 6 chiffres.
 */
export default function VerifyEmailPage() {
  const draft = useMemo(() => loadAuthDraft(), []);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => prev.map((d, i) => (i === index ? '' : d)));
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      setDigits((prev) => prev.map((_, i) => pasted[i] ?? ''));
      const nextFocus = Math.min(5, pasted.length - 1);
      inputsRef.current[nextFocus]?.focus();
      return;
    }

    setDigits((prev) => prev.map((d, i) => (i === index ? clean : d)));
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = digits.join('');
    if (code.length < 6) {
      setError('Veuillez saisir les 6 chiffres du code de vérification.');
      return;
    }
    setVerified(true);
    setTimeout(() => navigateTo('/onboarding'), 750);
  };

  const handleFillDemoCode = () => {
    setDigits(['4', '8', '2', '9', '1', '0']);
    setError(null);
  };

  return (
    <AuthShell
      activePath="/verify-email"
      asideTitle="Confirmez que c'est bien vous."
      asideSubtitle="Une rapide vérification protège votre identité sur Sangisa et vous permet de recevoir les messages de votre réseau."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Vérifiez votre e-mail
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Nous avons envoyé un code à 6 chiffres à{' '}
          <strong className="font-semibold text-slate-900">
            {draft.email || 'vous@domaine.com'}
          </strong>
          .
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {verified && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Adresse e-mail vérifiée ! Préparation de votre profil...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Code de vérification à 6 chiffres
              </label>
              <button
                type="button"
                onClick={handleFillDemoCode}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Remplir un code démo
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-6 gap-2 sm:gap-3">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputsRef.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label={`Chiffre ${index + 1}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 text-center font-mono text-lg font-bold text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <span>Valider et continuer</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs">
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={() => setCooldown(30)}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700 disabled:text-slate-400"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {cooldown > 0
                ? `Renvoyer le code (${cooldown} s)`
                : 'Renvoyer le code par e-mail'}
            </span>
          </button>

          <a href="/register" className="font-medium text-slate-500 hover:text-slate-900">
            Modifier l&apos;e-mail
          </a>
        </div>
      </div>
    </AuthShell>
  );
}
