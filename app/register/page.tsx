'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  AtSign,
  Check,
  Eye,
  EyeOff,
  Github,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import {
  evaluatePasswordStrength,
  navigateTo,
  saveAuthDraft,
} from '@/components/auth/authHelpers';

const ROLE_OPTIONS = [
  'Développeur Backend & API',
  'Développeur Full-Stack',
  'Designer Produit / UI',
  'Chef de projet & Product Manager',
  'Ingénieur Mobile & Cloud',
  'Data, IA & Recherche',
  'Recruteur / Ressources Humaines',
];

/**
 * Page Inscription (/register) — Design humain et accueillant inspiré des réseaux sociaux.
 */
export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedHandle = useMemo(
    () => handle.trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_-]/g, ''),
    [handle],
  );

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Veuillez saisir votre nom complet.');
      return;
    }
    if (normalizedHandle.length < 3) {
      setError('Votre pseudonyme doit contenir au moins 3 caractères alphanumériques.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (strength.score < 2) {
      setError('Veuillez choisir un mot de passe plus robuste (au moins 8 caractères).');
      return;
    }
    if (password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    if (!acceptedTerms) {
      setError("Veuillez accepter les conditions d'utilisation pour continuer.");
      return;
    }

    saveAuthDraft({
      fullName: fullName.trim(),
      handle: `@${normalizedHandle}`,
      email: email.trim(),
      role,
    });
    navigateTo('/verify-email');
  };

  const handleOAuthRegister = (provider: 'GitHub' | 'Google') => {
    saveAuthDraft({
      fullName: 'Nouveau Membre',
      handle: '@membre_sangisa',
      email: `membre@${provider.toLowerCase()}.example`,
      role,
    });
    navigateTo('/onboarding');
  };

  return (
    <AuthShell
      activePath="/register"
      asideTitle="Rejoignez une communauté où chaque projet trouve sa place."
      asideSubtitle="Créez votre profil en une minute, rencontrez des pairs passionnés, collaborez sur des missions ou partagez votre savoir-faire."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Créer un compte
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            C&apos;est rapide, simple et ouvert à tous les profils.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleOAuthRegister('Google')}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <span
              aria-hidden="true"
              className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 font-display text-[10px] font-bold text-white"
            >
              G
            </span>
            <span>Avec Google</span>
          </button>
          <button
            type="button"
            onClick={() => handleOAuthRegister('GitHub')}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span>Avec GitHub</span>
          </button>
        </div>

        <div className="relative my-4 flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 shrink-0 text-[11px] font-medium text-slate-400">
            ou avec votre e-mail
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Nom complet
              </label>
              <div className="relative mt-1">
                <User
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Jonas Kabasele"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-handle"
                className="block text-xs font-semibold text-slate-700"
              >
                Nom d&apos;utilisateur
              </label>
              <div className="relative mt-1">
                <AtSign
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="reg-handle"
                  type="text"
                  required
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="jonaskab"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {normalizedHandle && (
            <p className="font-mono text-[11px] text-slate-500">
              Votre adresse publique :{' '}
              <span className="font-semibold text-blue-600">
                sangisa.dev/@{normalizedHandle}
              </span>
            </p>
          )}

          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-semibold text-slate-700"
            >
              Adresse e-mail
            </label>
            <div className="relative mt-1">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@domaine.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-role"
              className="block text-xs font-semibold text-slate-700"
            >
              Votre domaine principal
            </label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Mot de passe
            </label>
            <div className="relative mt-1">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 caractères"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                }
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
                      className={`h-1.5 flex-1 rounded-full ${
                        strength.score >= step ? strength.barClass : 'bg-slate-200'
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
              htmlFor="reg-confirm"
              className="block text-xs font-semibold text-slate-700"
            >
              Confirmer le mot de passe
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Saisissez à nouveau le mot de passe"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 pt-0.5 text-xs leading-relaxed text-slate-600">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
            />
            <span>
              J&apos;accepte les conditions d&apos;utilisation et la politique de
              confidentialité de Sangisa.
            </span>
          </label>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <span>S&apos;inscrire gratuitement</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
          Vous avez déjà un compte ?{' '}
          <a href="/login" className="font-semibold text-blue-600 hover:underline">
            Se connecter
          </a>
        </p>
      </div>
    </AuthShell>
  );
}
