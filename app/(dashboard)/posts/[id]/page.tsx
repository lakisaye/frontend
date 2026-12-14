import { Suspense } from "react";
import type { Metadata } from "next";

import { PostPage } from "@/features/posts";
import { NarrowSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Publication · Lakisaye" };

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
