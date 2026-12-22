import { Suspense } from "react";
import type { Metadata } from "next";

import { questionMetadata } from "@/lib/seo/pages";

import { QuestionPage } from "@/features/qa";
import { DetailSkeleton } from "@/components/shared/skeletons";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/community/questions/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  return questionMetadata(id);
}

/** Écosystème d'une question (/community/questions/[id]). */
export default function QuestionRoute(props: PageProps<"/community/questions/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de la question" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuestionPage key={id} id={id} />;
}
