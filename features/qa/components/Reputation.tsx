"use client";

import { useEffect, useState } from "react";
import { Award, CheckCircle2, HelpCircle, MessageSquare } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { isAbortError } from "@/lib/api/query";

import { reputationLevel } from "../constants";
import { getMemberQa } from "../services/qa-service";
import type { MemberQa } from "../types";

/** Réputation à côté d'un nom dans les Q&R (« ◆ 125 »), avec le palier en infobulle. */
export function ReputationBadge({ reputation }: { reputation: number }) {
    const level = reputationLevel(reputation);
    return (
        <span title={`Réputation Q&R : ${reputation} · ${level.label}`} aria-label={`Réputation ${reputation}`}
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[10px] font-semibold tabular-nums ring-1 ${level.badge}`}>
            <Award className="size-2.5" aria-hidden="true" /> {reputation}
        </span>
    );
}

/** Carte « Réputation Q&R » du profil (emplacement `headerExtra`). Sans `username` : mon profil. */
export function ProfileQaCard({ username }: { username?: string }) {
    const { user } = useSession();
    const target = username ?? user?.username ?? "";
    const [data, setData] = useState<MemberQa | null>(null);

    useEffect(() => {
        if (!target) return;
        const controller = new AbortController();
        getMemberQa(target, controller.signal).then(setData).catch((err: unknown) => { if (!isAbortError(err)) setData(null); });
        return () => controller.abort();
    }, [target]);

    if (!data) return null;
    const level = reputationLevel(data.reputation);
    const progress = level.next ? Math.round(100 * (1 - level.next.missing / (data.reputation + level.next.missing))) : 100;

    return (
        <section aria-label="Réputation Q&R" className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm">
                    <Award className="size-4 text-slate-400" aria-hidden="true" />
                    <strong className="font-display text-lg font-bold text-slate-900 tabular-nums">{data.reputation}</strong>
                    <span className="text-slate-600">de réputation Q&amp;R</span>
                </p>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${level.badge}`}>{level.label}</span>
            </div>
            {level.next && (
                <div className="mt-2.5">
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}
                        aria-label={`Progression vers ${level.next.label}`}>
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">Encore {level.next.missing} points pour devenir {level.next.label}</p>
                </div>
            )}
            <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600 tabular-nums">
                <span className="inline-flex items-center gap-1"><HelpCircle className="size-3.5 text-slate-400" aria-hidden="true" /> {data.questions_count} question{data.questions_count > 1 ? "s" : ""}</span>
                <span className="inline-flex items-center gap-1"><MessageSquare className="size-3.5 text-slate-400" aria-hidden="true" /> {data.answers_count} réponse{data.answers_count > 1 ? "s" : ""}</span>
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden="true" /> {data.accepted_count} acceptée{data.accepted_count > 1 ? "s" : ""}</span>
            </p>
        </section>
    );
}
