import type { Metadata } from 'next';

import { AuthShell } from '@/features/auth/components/AuthShell';
import { ProviderCallback } from '@/features/auth/components/social/ProviderCallback';

export const metadata: Metadata = { title: 'Connexion · Lakisaye' };

/** Retour de Google / GitHub : session ouverte, ou premier passage (nom d'utilisateur + conditions). */
export default function ProviderCallbackPage() {
  return (
    <AuthShell
      showCommunity={false}
      asideTitle="Bienvenue sur Lakisaye."
      asideSubtitle="Encore un instant : nous terminons votre connexion."
    >
      <ProviderCallback />
    </AuthShell>
  );
}
