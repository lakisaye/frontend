import { WizardSkeleton } from "@/components/shared/skeletons";

/** Squelette affiché instantanément pendant le chargement de la page. */
export default function Loading() {
  return <WizardSkeleton label="Chargement du formulaire de publication" />;
}
