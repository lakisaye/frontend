"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BellRing } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";

import { followQuestion } from "../services/qa-service";

/** Suivre une question (elle apparaît dans l'onglet « Suivies »). */
export function FollowButton({ questionId, following, onChange, compact = false }: {
    questionId: string;
    following: boolean;
    onChange: (following: boolean) => void;
    compact?: boolean;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { status } = useSession();
    const [pending, setPending] = useState(false);

    const toggle = async () => {
        if (status !== "authenticated") {
            router.push(`/login?next=${encodeURIComponent(pathname)}`);
            return;
        }
        setPending(true);
        try {
            const result = await followQuestion(questionId, !following);
            onChange(result.following);
        } finally {
            setPending(false);
        }
    };

    const Icon = following ? BellRing : Bell;
    return (
        <button type="button" onClick={() => void toggle()} disabled={pending} aria-pressed={following}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border font-semibold whitespace-nowrap transition-colors disabled:opacity-60 ${
                compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-xs"} ${
                following ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            <Icon className="size-3.5" aria-hidden="true" />
            {following ? (compact ? "Suivie" : "Question suivie") : "Suivre"}
        </button>
    );
}
