'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { evaluatePasswordStrength } from '@/features/auth/components/authHelpers';
import { PASSWORD_RULES } from '@/features/auth/shema/register-shema';
import {
  clearResetDraft,
  loadResetDraft,
} from '@/features/auth/components/forgot-password/reset-code-storage';
import { isResetProcessMissing, resetPassword } from '@/features/auth/services/auth-service';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage, isApiError } from '@/lib/api/errors';
import type { AllauthResponse } from '@/features/auth/types/auth-type';

// Lecture du code transmis par /forgot-password (sessionStorage, côté navigateur uniquement).
const subscribeNoop = () => () => {};
const readDraftSnapshot = () => JSON.stringify(loadResetDraft());
const serverDraftSnapshot = () => 'undefined';

/**
 * Page Réinitialisation du mot de passe (/reset-password).
 * Étape finale du parcours « mot de passe oublié » (code déjà vérifié).
 */
export default function ResetPasswordPage() {
  const draftSnapshot = useSyncExternalStore(subscribeNoop, readDraftSnapshot, serverDraftSnapshot);
  const draft = useMemo(
    () => (draftSnapshot === 'undefined' ? undefined : (JSON.parse(draftSnapshot) as ReturnType<typeof loadResetDraft>)),
    [draftSnapshot],
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!draft) return;

    // Mêmes règles qu'à l'inscription : un mot de passe refusé à l'inscription l'est aussi ici.
    const failed = PASSWORD_RULES.find((rule) => !rule.test(password));
    if (failed) {
      setError(`Mot de passe trop faible : ${failed.message.charAt(0).toLowerCase()}${failed.message.slice(1)}`);
      return;
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe saisis ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(draft.code, password);
      clearResetDraft();
      setSuccess(true);
    } catch (err) {
      if (isResetProcessMissing(err)) {
        clearResetDraft();
        setExpired(true);
      } else if (isApiError(err) && err.status === 400) {
        // Ex. mot de passe trop courant ou trop proche du nom d'utilisateur (validateurs Django).
        const body = err.data as AllauthResponse | null;
        setError(body?.errors?.map((item) => item.message).join(' ') || getErrorMessage(err));
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Pas de code valide (accès direct, onglet différent, demande expirée).
  // (après un succès, le brouillon est effacé : l'écran de confirmation reste prioritaire)
  if ((draft === null || expired) && !success) {
    return (
      <AuthShell
        asideTitle="Choisissez un nouveau mot de passe."
        asideSubtitle="Protégez votre compte personnel, vos échanges et vos réalisations avec un mot de passe unique."
      >
        <div role="alert" className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
          <h2 className="font-display text-xl font-bold text-slate-900">Demande expirée</h2>
          <p className="mt-2 text-sm text-slate-600">
            Le code de réinitialisation est manquant ou n&apos;est plus valable.
            Demandez-en un nouveau pour continuer.
          </p>
          <Link
            href="/forgot-password"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <span>Recevoir un nouveau code</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      asideTitle="Choisissez un nouveau mot de passe."
      asideSubtitle="Protégez votre compte personnel, vos échanges et vos réalisations avec un mot de passe unique."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        {!success ? (
          <>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Nouveau mot de passe
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {draft?.email
                  ? `Compte concerné : ${draft.email}`
                  : 'Saisissez et confirmez votre nouveau mot de passe.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nouveau mot de passe
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 caractères"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe'
                    }
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {password && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 flex-1 rounded-full ${strength.score >= step ? strength.barClass : 'bg-slate-200'
                            }`}
                        />
                      ))}
                      <span className="ml-2 text-[11px] font-medium text-slate-600">
                        {strength.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      <span className={strength.checks.minLength ? 'text-emerald-700' : ''}>
                        <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />8+ car.
                      </span>
                      <span className={strength.checks.hasUpper ? 'text-emerald-700' : ''}>
                        <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />Majuscule
                      </span>
                      <span className={strength.checks.hasNumber ? 'text-emerald-700' : ''}>
                        <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />Chiffre
                      </span>
                      <span className={strength.checks.hasSymbol ? 'text-emerald-700' : ''}>
                        <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />Symbole
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="reset-confirm"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Confirmer le nouveau mot de passe
                </label>
                <input
                  id="reset-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Répétez le mot de passe"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !draft}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting && <Spinner />}
                <span>Mettre à jour le mot de passe</span>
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
              Mot de passe mis à jour
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Votre nouveau mot de passe a bien été enregistré. Vous pouvez maintenant
              vous reconnecter.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <span>Aller à la connexion</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
