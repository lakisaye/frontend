"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";

import { nextVote, scoreAfter } from "../constants";
import type { VoteResult, VoteValue } from "../types";

/**
 * Vote pour / contre avec score (style Stack Overflow), affiché de façon optimiste.
 * `blockedReason` désactive le vote (auteur, non-membre…) en expliquant pourquoi.
 */
export function VoteControl({ score, myVote, onVote, onChange, blockedReason, orientation = "vertical", label }: {
    score: number;
    myVote: number;
    onVote: (value: VoteValue) => Promise<VoteResult>;
    onChange?: (result: VoteResult) => void;
    blockedReason?: string | null;
    orientation?: "vertical" | "horizontal";
    label: string;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { status } = useSession();
    const [optimistic, setOptimistic] = useState<VoteResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const shown = optimistic ?? { score, my_vote: myVote };

    const vote = async (clicked: 1 | -1) => {
        if (status !== "authenticated") {
            router.push(`/login?next=${encodeURIComponent(pathname)}`);
            return;
        }
        if (blockedReason || optimistic) return;
        const next = nextVote(shown.my_vote, clicked);
        setError(null);
        setOptimistic({ score: scoreAfter(shown.score, shown.my_vote, next), my_vote: next });
        try {
            const result = await onVote(next);
            onChange?.(result);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setOptimistic(null);
        }
    };

    const vertical = orientation === "vertical";
    const button = (dir: 1 | -1) => {
        const active = shown.my_vote === dir;
        const Icon = dir === 1 ? ChevronUp : ChevronDown;
        return (
            <button type="button" onClick={() => void vote(dir)} aria-pressed={active}
                aria-label={`${dir === 1 ? "Voter pour" : "Voter contre"} ${label}`}
                title={blockedReason ?? (dir === 1 ? "Utile, clair, bien documenté" : "Peu utile ou incorrect")}
                disabled={Boolean(blockedReason) || Boolean(optimistic)}
                className={`flex items-center justify-center rounded-full border transition-colors ${
                    blockedReason ? "cursor-not-allowed opacity-50" : optimistic ? "cursor-wait" : ""} ${vertical ? "size-8" : "size-7"} ${
                    active
                        ? dir === 1 ? "border-blue-600 bg-blue-600 text-white" : "border-rose-500 bg-rose-500 text-white"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900"
                }`}>
                <Icon className="size-4" aria-hidden="true" />
            </button>
        );
    };

    return (
        <div className={`flex items-center ${vertical ? "flex-col gap-1" : "gap-1.5"}`}>
            {button(1)}
            <span aria-label={`Score : ${shown.score}`} className={`min-w-6 text-center text-sm font-bold tabular-nums ${
                shown.score > 0 ? "text-blue-700" : shown.score < 0 ? "text-rose-600" : "text-slate-700"}`}>
                {shown.score}
            </span>
            {button(-1)}
            {error && <span role="alert" className="sr-only">{error}</span>}
        </div>
    );
}
