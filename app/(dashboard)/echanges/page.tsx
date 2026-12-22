import { Suspense } from "react";
import type { Metadata } from "next";

import { ChatSkeleton } from "@/components/shared/skeletons";
import { MessagingWorkspace } from "@/features/messaging";

export const metadata: Metadata = { title: "Échanges · Lakisaye" };

/** Échanges (/echanges) : messages privés, groupes et salons des collectifs, réservés aux membres connectés. */
export default function EchangesPage() {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <MessagingWorkspace />
    </Suspense>
  );
}
