import {
  ArrowLeft,
} from 'lucide-react';
import { AuthShell } from '@/features/auth/components/AuthShell';
import ForgotPasswordFlow from '@/features/auth/components/forgot-password/forgot-password-flow';
import Link from 'next/link';

/**
 * Page Mot de passe oublié (/forgot-password) — envoi puis vérification d'un code à 6 chiffres.
 */
export default function ForgotPasswordPage() {
  return (
    <AuthShell
      asideTitle="Retrouvez votre compte en quelques instants."
      asideSubtitle="Nous vous envoyons un code personnel et sécurisé pour reprendre accès à vos discussions, contacts et projets."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <ForgotPasswordFlow />

        <div className="mt-6 border-t border-slate-100 pt-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour à la connexion</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
