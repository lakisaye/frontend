import {
  Mail,
} from 'lucide-react';
import { AuthShell } from '@/features/auth/components/AuthShell';
import FormVerifyEmail from '@/features/auth/components/verify-email/form-verify-email';
import { Suspense } from 'react';

/**
 * Page Vérification d'e-mail (/verify-email) — Code OTP à 6 chiffres.
 */
export default function VerifyEmailPage() {

  return (
    <AuthShell
      asideTitle="Confirmez que c'est bien vous."
      asideSubtitle="Une rapide vérification protège votre identité sur Sangisa et vous permet de recevoir les messages de votre réseau."
    >
      <div className="text-center rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Mail className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Vérifiez votre e-mail
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Nous avons envoyé un code à 6 chiffres à l’adresse e-mail associée à votre compte.
          Saisissez-le ci-dessous pour continuer.
        </p>

        <Suspense>
          <FormVerifyEmail />
        </Suspense>

      </div>
    </AuthShell>
  );
}
