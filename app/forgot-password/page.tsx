'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { saveAuthDraft } from '@/components/auth/authHelpers';

/**
 * Page Mot de passe oublié (/forgot-password) — Demande de lien de réinitialisation.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes('@') || !email.includes('.')) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    saveAuthDraft({ email: email.trim() });
    setSent(true);
    setCooldown(30);
  };

  return (
    <AuthShell
      activePath="/forgot-password"
      asideTitle="Retrouvez votre compte en quelques instants."
      asideSubtitle="Nous vous envoyons un lien personnel et sécurisé pour reprendre accès à vos discussions, contacts et projets."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        {!sent ? (
          <>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Retrouver votre compte
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Indiquez l&apos;adresse e-mail liée à votre profil Sangisa. Nous vous
                enverrons un lien pour définir un nouveau mot de passe.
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

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Adresse e-mail du compte
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@domaine.com"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-blue-700"
              >
                <span>Envoyer le lien de réinitialisation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </>
        ) : (
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
              Vérifiez votre boîte de réception
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Si un compte est associé à{' '}
              <strong className="font-semibold text-slate-900">{email}</strong>, un lien
              de réinitialisation valable 15 minutes vient d&apos;être généré.
            </p>

            <div className="mt-6 space-y-3">
              <a
                href="/reset-password"
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <span>Ouvrir la page de réinitialisation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                disabled={cooldown > 0}
                onClick={() => setCooldown(30)}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {cooldown > 0
                    ? `Renvoyer le lien dans ${cooldown} s`
                    : "Renvoyer l'e-mail de réinitialisation"}
                </span>
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4">
          <a
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour à la connexion</span>
          </a>
        </div>
      </div>
    </AuthShell>
  );
}
