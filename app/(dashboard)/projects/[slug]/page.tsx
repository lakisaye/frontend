import { Suspense } from "react";
import type { Metadata } from "next";

import { ProjectPage } from "@/features/projects";

export const metadata: Metadata = { title: "Projet · Lakisaye" };

/** Fiche d'un projet (/projects/[slug]) : journal, liens de test, aperçus, testeurs. */
export default function ProjectRoute(props: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectPage key={slug} slug={slug} />;
}
