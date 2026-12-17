import { Suspense } from "react";
import type { Metadata } from "next";

import { NotificationsCenter } from "@/features/notifications";

export const metadata: Metadata = { title: "Notifications · Lakisaye" };

/** Centre de notifications (/notifications, ?categorie=job…) — réservé aux membres connectés. */
export default function NotificationsPage() {
  return (
    <Suspense>
      <NotificationsCenter />
    </Suspense>
  );
}
