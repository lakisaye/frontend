import { DetailSkeleton } from "@/components/shared/skeletons";

/** Squelette affiché instantanément pendant le chargement de la page. */
export default function Loading() {
  return <DetailSkeleton label="Chargement du collectif" cover />;
}
