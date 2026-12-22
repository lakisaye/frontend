import { Suspense } from "react";
import type { Metadata } from "next";

import { postMetadata } from "@/lib/seo/pages";

import { PostPage } from "@/features/posts";
import { NarrowSkeleton } from "@/components/shared/skeletons";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/posts/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  return postMetadata(id);
}

/** Publication partagée (/posts/[id]) — lisible sans compte. */
export default function SinglePostPage(props: PageProps<"/posts/[id]">) {
  return (
    <Suspense fallback={<NarrowSkeleton label="Chargement de la publication" />}>
      <ResolvedPost params={props.params} />
    </Suspense>
  );
}

async function ResolvedPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostPage key={id} id={id} />;
}
