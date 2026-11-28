import { AuthShell } from '@/features/auth/components/AuthShell';
import RegisterForm from '@/features/auth/components/register/register-form';
import Link from 'next/link';
import { Suspense } from 'react';
import { redirectAuthenticatedUser } from '@/features/auth/server';

// const ROLE_OPTIONS = [
//   'Développeur Backend & API',
//   'Développeur Full-Stack',
//   'Designer Produit / UI',
//   'Chef de projet & Product Manager',
//   'Ingénieur Mobile & Cloud',
//   'Data, IA & Recherche',
//   'Recruteur / Ressources Humaines',
// ];

/**
 * Page Inscription (/register) — Design humain et accueillant inspiré des réseaux sociaux.
 */
export default function RegisterPage() {
  return (
    <Suspense fallback={<SessionCheckFallback />}>
      <RegisterPageContent />
    </Suspense>
  );
}

async function RegisterPageContent() {
  await redirectAuthenticatedUser();

  return (
    <AuthShell
      asideTitle="Rejoignez une communauté où chaque projet trouve sa place."
      asideSubtitle="Créez votre profil en une minute, rencontrez des pairs passionnés, collaborez sur des missions ou partagez votre savoir-faire."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Créer un compte
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            C&apos;est rapide, simple et ouvert à tous les profils.
          </p>
        </div>

        {/* Formulaire d'inscription en step */}
        <Suspense>
          <RegisterForm />
        </Suspense>

        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
          Vous avez déjà un compte ?{' '}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

function SessionCheckFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500" role="status">
      Vérification de la session…
    </div>
  );
}