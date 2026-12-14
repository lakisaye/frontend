import { ListSkeleton } from "@/components/shared/skeletons";

/** Squelette affiché instantanément pendant le chargement de la page. */
export default function Loading() {
  return <ListSkeleton label="Chargement de vos API" aside={false} />;
}
