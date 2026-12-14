import { CatalogSkeleton } from "@/components/shared/skeletons";

/** Squelette affiché instantanément pendant le chargement de la page. */
export default function Loading() {
  return <CatalogSkeleton label="Chargement des technologies" cards={9} />;
}
