import { Suspense } from "react";

import { AuthShell } from "@/features/auth/components/AuthShell";
import { SessionProvider } from "@/features/auth/components/SessionProvider";
import { SaveLoginPrompt } from "@/features/auth/components/saved-logins/SaveLoginPrompt";

export const metadata = {
    title: "Enregistrer vos informations de connexion — Sangisa",
};

/** /save-login — page privée affichée après une connexion par mot de passe. */
export default function SaveLoginPage() {
    return (
        <AuthShell
            asideTitle="Revenez en un clic."
            asideSubtitle="Enregistrez votre profil sur cet appareil et passez facilement d'un compte à l'autre, comme sur vos réseaux habituels."
        >
            <SessionProvider>
                <Suspense>
                    <SaveLoginPrompt />
                </Suspense>
            </SessionProvider>
        </AuthShell>
    );
}
