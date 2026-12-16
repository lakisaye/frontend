'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, AtSign, UserPlus } from 'lucide-react';
import Link from 'next/link';

import { Spinner } from '@/components/ui/spinner';
import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';

import { splitAllauthErrors } from '../../lib/allauth-errors';
import { homeAfterLogin } from '../../lib/after-login';
import { completeProviderSignup } from '../../services/security-service';
import { isFlowPending, type AllauthResponse } from '../../types/auth-type';
import { navigateTo } from '../authHelpers';

const AUTH = '/_allauth/browser/v1/auth';

interface PendingSignup {
  user?: { username?: string };
  account?: { display?: string; provider?: { name?: string } };
  email?: { email: string; primary: boolean }[];
}

type State =
  | { step: 'loading' }
  | { step: 'error'; message: string }
  | { step: 'signup'; provider: string; display: string; email: string; emailEditable: boolean };

const ERRORS: Record<string, string> = {
  cancelled: 'Connexion annulée.',
  denied: 'Vous avez refusé l’accès : rien n’a été partagé avec Lakisaye.',
};

async function sessionBody(): Promise<AllauthResponse | null> {
  try {
    return await api.get<AllauthResponse>(`${AUTH}/session`);
  } catch (error) {
    return isApiError(error) ? (error.data as AllauthResponse | null) : null;
  }
}

/**
 * Retour de Google / GitHub (/auth/callback) : ouvre la session, ou demande au premier
 * passage le nom d'utilisateur et l'acceptation des conditions.
 */
export function ProviderCallback() {
  const [state, setState] = useState<State>({ step: 'loading' });
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; email?: string; terms?: string; form?: string | null }>({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');
    const error = params.get('error');
    if (error) {
      // Retour d'erreur d'allauth : on l'affiche (pas d'appel tant que rien n'a changé).
      queueMicrotask(() => setState({ step: 'error', message: ERRORS[error] ?? 'La connexion avec ce service a échoué. Réessayez ou utilisez votre mot de passe.' }));
      return;
    }
    void (async () => {
      const body = await sessionBody();
      if (body?.meta?.is_authenticated) return navigateTo(await homeAfterLogin(next));
      if (isFlowPending(body, 'mfa_authenticate')) return navigateTo(`/verify-2fa${next ? `?next=${encodeURIComponent(next)}` : ''}`);
      if (isFlowPending(body, 'verify_email')) return navigateTo('/verify-email');
      if (isFlowPending(body, 'provider_signup')) {
        const signup = (await api.get<{ data: PendingSignup }>(`${AUTH}/provider/signup`)).data;
        const primary = signup.email?.find((e) => e.primary)?.email ?? signup.email?.[0]?.email ?? '';
        setUsername((signup.user?.username ?? '').toLowerCase());
        setEmail(primary);
        setState({
          step: 'signup',
          provider: signup.account?.provider?.name ?? 'ce service',
          display: signup.account?.display ?? '',
          email: primary,
          emailEditable: !primary,
        });
        return;
      }
      setState({ step: 'error', message: 'La connexion a expiré. Recommencez depuis la page de connexion.' });
    })().catch(() => setState({ step: 'error', message: 'Serveur injoignable. Réessayez dans un instant.' }));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!terms) {
      setErrors({ terms: 'Acceptez les conditions pour créer votre compte.' });
      return;
    }
    setErrors({});
    setPending(true);
    try {
      await completeProviderSignup({ username: username.trim(), email: email.trim(), terms });
      navigateTo(await homeAfterLogin(null));
    } catch (err) {
      setPending(false);
      const body = isApiError(err) ? (err.data as AllauthResponse | null) : null;
      // Adresse à confirmer (ou déjà utilisée : allauth ne le révèle pas et prévient sa propriétaire).
      if (isFlowPending(body, 'verify_email')) return navigateTo('/verify-email');
      const { fieldErrors, formError } = splitAllauthErrors(err, ['username', 'email', 'terms'] as const);
      setErrors({ ...fieldErrors, form: formError });
    }
  };

  if (state.step === 'loading') {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-10 text-sm text-slate-500 shadow-[0_12px_36px_rgba(15,23,42,0.08)]" role="status">
        <Spinner /> Connexion en cours…
      </div>
    );
  }

  if (state.step === 'error') {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
        <Link href="/login" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Revenir à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
        <UserPlus className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">Dernière étape</h2>
      <p className="mt-1.5 text-sm text-slate-600">
        Vous arrivez avec {state.provider}{state.display ? <> (<strong>{state.display}</strong>)</> : null}. Choisissez votre nom
        d&apos;utilisateur : c&apos;est votre identifiant public sur Lakisaye, il ne pourra plus changer.
      </p>

      {errors.form && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errors.form}</span>
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <div>
          <label htmlFor="social-username" className="text-xs font-semibold text-slate-700">Nom d&apos;utilisateur</label>
          <div className="relative mt-1.5">
            <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input id="social-username" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus
              autoCapitalize="none" spellCheck={false} aria-invalid={errors.username ? true : undefined}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none" />
          </div>
          {errors.username && <p className="mt-1 text-xs text-rose-600">{errors.username}</p>}
        </div>

        <div>
          <label htmlFor="social-email" className="text-xs font-semibold text-slate-700">Adresse e-mail</label>
          <input id="social-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} readOnly={!state.emailEditable}
            aria-invalid={errors.email ? true : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 read-only:text-slate-500 focus:border-blue-600 focus:bg-white focus:outline-none" />
          {errors.email ? <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
            : !state.emailEditable && <p className="mt-1 text-[11px] text-slate-500">Transmise par {state.provider}. Vous pourrez la changer dans vos paramètres.</p>}
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-700">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600" />
          <span>
            J&apos;accepte les <Link href="/terms" target="_blank" className="font-semibold text-blue-700 hover:underline">conditions d&apos;utilisation</Link> et
            la <Link href="/privacy" target="_blank" className="font-semibold text-blue-700 hover:underline">politique de confidentialité</Link>.
          </span>
        </label>
        {errors.terms && <p className="-mt-2 text-xs text-rose-600">{errors.terms}</p>}

        <button type="submit" disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
          {pending && <Spinner />} Créer mon compte
        </button>
      </form>
    </div>
  );
}
