import type { Metadata } from 'next';

import { AuthShell } from '@/features/auth/components/AuthShell';
import { TwoFactorChallenge } from '@/features/auth/components/two-factor/TwoFactorChallenge';

export const metadata: Metadata = { title: 'Vérification en deux étapes · Lakisaye' };

/** Page Double authentification (/verify-2fa) : code de l'application ou code de secours. */
export default function Verify2faPage() {
  return (
    <AuthShell
      asideTitle="Votre sécurité passe avant tout."
      asideSubtitle="Un code de vérification rapide pour vous assurer que personne d'autre ne puisse accéder à votre compte."
    >
      <TwoFactorChallenge />
    </AuthShell>
  );
}
