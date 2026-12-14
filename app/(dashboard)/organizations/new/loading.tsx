import { NarrowSkeleton } from "@/components/shared/skeletons";

/** Squelette affiché instantanément pendant le chargement de la page. */
export default function Loading() {
  return <NarrowSkeleton label="Chargement du formulaire" variant="form" />;
}
