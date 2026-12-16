import { SessionProvider } from "@/features/auth/components/SessionProvider";
import { OnboardingWizard } from "@/features/onboarding";

export const metadata = {
    title: "Configuration du compte — Sangisa",
};

/** Onboarding (/onboarding) — configuration guidée après l'inscription. */
export default function OnboardingPage() {
    return (
        <SessionProvider>
            <OnboardingWizard />
        </SessionProvider>
    );
}
