import { Suspense } from "react";
import type { Metadata } from "next";

import { QuestionPage } from "@/features/qa";

export const metadata: Metadata = { title: "Question · Lakisaye" };

/** Écosystème d'une question (/community/questions/[id]). */
export default function QuestionRoute(props: PageProps<"/community/questions/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuestionPage key={id} id={id} />;
}
