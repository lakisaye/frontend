import type { Metadata } from "next";

import { ModerationDesk } from "@/features/moderation/components/ModerationDesk";

export const metadata: Metadata = { title: "Modération · Lakisaye" };

/** File de modération (/moderation) — réservée à l'équipe. */
export default function Page() {
    return <ModerationDesk />;
}
