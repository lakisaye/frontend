import { Suspense } from "react";
import type { Metadata } from "next";

import { OrganizationPage, OrganizationSkeleton } from "@/features/organizations";

export async function generateMetadata(props: PageProps<"/organizations/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: `@${decodeURIComponent(slug)} · Organisations · Lakisaye` };
}

/** Page publique d'une organisation (/organizations/[slug]). */
export default function OrganizationDetailPage(props: PageProps<"/organizations/[slug]">) {
  return (
    <Suspense fallback={<OrganizationSkeleton />}>
      <ResolvedOrganization params={props.params} />
    </Suspense>
  );
}

async function ResolvedOrganization({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <OrganizationPage key={slug} slug={decodeURIComponent(slug)} />;
}
