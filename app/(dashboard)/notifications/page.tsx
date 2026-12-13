import type { Metadata } from "next";

import { NotificationsCenter } from "@/features/notifications";

export const metadata: Metadata = { title: "Notifications · Lakisaye" };

/** Centre de notifications (/notifications) — réservé aux membres connectés. */
export default function NotificationsPage() {
  return <NotificationsCenter />;
}
