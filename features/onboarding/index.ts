// API publique du domaine « onboarding » pour le reste du front.
export { OnboardingWizard } from "./components/OnboardingWizard";
export * from "./types";
export {
    buildOnboardingPayload,
    completeOnboarding,
    getOnboardingStatus,
    skipOnboarding,
    type OnboardingStatus,
} from "./services/onboarding-service";
