import { OrganizationSkeleton } from "@/features/organizations/components/OrganizationPage";

/** Squelette affiché instantanément pendant le chargement de l'organisation. */
export default function Loading() {
  return <OrganizationSkeleton />;
}
