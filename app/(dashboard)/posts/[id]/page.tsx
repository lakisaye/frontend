import { Suspense } from "react";
import type { Metadata } from "next";

import { PostPage } from "@/features/posts";

export const metadata: Metadata = { title: "Publication · Lakisaye" };

/** Publication partagée (/posts/[id]) — lisible sans compte. */
export default function SinglePostPage(props: PageProps<"/posts/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-56 max-w-2xl animate-pulse px-4 py-6" />}>
      <ResolvedPost params={props.params} />
    </Suspense>
  );
}

async function ResolvedPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostPage key={id} id={id} />;
}
