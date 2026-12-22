import { Suspense } from "react";
import type { Metadata } from "next";

import { projectMetadata } from "@/lib/seo/pages";

import { ProjectPage } from "@/features/projects";
import { DetailSkeleton } from "@/components/shared/skeletons";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return projectMetadata(slug);
}

/** Fiche d'un projet (/projects/[slug]) : journal, liens de test, aperçus, testeurs. */
export default function ProjectRoute(props: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement du projet" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectPage key={slug} slug={slug} />;
}
