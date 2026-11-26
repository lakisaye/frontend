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
import { AuthShell } from '@/features/auth/components/AuthShell';
import { saveAuthDraft } from '@/features/auth/components/authHelpers';
import EnterEmailForgotForm from '@/features/auth/components/forgot-password/enter-email-forgot-form';
import VerifyOtpForgotForm from '@/features/auth/components/forgot-password/verify-otp-forgot-form';

/**
 * Page Mot de passe oublié (/forgot-password) — Demande de lien de réinitialisation.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <AuthShell
      asideTitle="Retrouvez votre compte en quelques instants."
      asideSubtitle="Nous vous envoyons un lien personnel et sécurisé pour reprendre accès à vos discussions, contacts et projets."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        {!sent ? (
          <EnterEmailForgotForm />
        ) : (
          <VerifyOtpForgotForm email='' />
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
