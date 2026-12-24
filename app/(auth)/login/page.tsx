import { AuthShell } from '@/features/auth/components/AuthShell';
import { ClosedAccountNotice } from '@/features/auth/components/login/ClosedAccountNotice';
import LoginForm from '@/features/auth/components/login/login-form';
import { SavedLoginTiles } from '@/features/auth/components/saved-logins/SavedLoginTiles';
import Link from 'next/link';
import { SocialButtons } from '@/features/auth/components/social/SocialButtons';
import { Suspense } from 'react';
import { redirectAuthenticatedUser } from '@/features/auth/server';

/**
 * Page Connexion (/login) — Design social humain inspiré de Facebook,
 * avec connexions récentes, champs épurés, OAuth et création de compte mise en avant.
 */
export default function LoginPage() {
  return (
    <Suspense fallback={<SessionCheckFallback />}>
      <LoginPageContent />
    </Suspense>
  );
}

async function LoginPageContent() {
  await redirectAuthenticatedUser();

  return (
    <AuthShell
      // Comptes enregistrés sur cet appareil (rien s'il n'y en a pas) ; la présentation
      // de la communauté est réservée à l'inscription.
      recentConnexion={<SavedLoginTiles />}
      showCommunity={false}
      asideTitle="Partagez et construisez avec des personnes qui vous ressemblent."
      asideSubtitle="Retrouvez vos discussions, vos communautés, vos projets et les opportunités partagées chaque jour par vos pairs."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">

        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Connexion à votre compte
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Pas encore de compte ?{' '}
            <Link href="/register" className="font-semibold text-blue-700 hover:underline">
              Créer un nouveau profil
            </Link>
          </p>
        </div>

        <Suspense>
          <ClosedAccountNotice />
          <LoginForm />
        </Suspense>


        {/* Google / GitHub (cachés tant qu'aucun fournisseur n'est configuré) */}
        <SocialButtons
          before={<>
            <div className="my-5 border-t border-slate-200" />
            <p className="mb-2.5 text-center text-[11px] font-medium text-slate-400">Ou continuer en un clic avec</p>
          </>}
        />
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
