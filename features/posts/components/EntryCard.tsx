"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { MissionCard } from "@/features/missions/components/MissionCard";
import { missionKeys } from "@/features/missions/queries";
import { SafetyMenu } from "@/features/moderation";
import { JobCard } from "@/features/opportunities/components/JobCard";
import { jobKeys } from "@/features/opportunities/queries";
import { qaKeys } from "@/features/qa/queries";
import { QuestionCard } from "@/features/qa/components/QuestionCard";
import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";
import { useOptimisticToggle } from "@/lib/hooks/use-optimistic-toggle";

import { setSaved } from "../services/posts-service";
import type { Post } from "../types";

export const isEntry = ({ question, job, mission }: Post) => Boolean(question || job || mission);

/** Même signet partout : sur l'entrée du fil, et sur l'offre ou la mission elle-même. */
const withSaved = (post: Post, saved: boolean): Post => ({
    ...post, saved,
    job: post.job && { ...post.job, is_saved: saved },
    mission: post.mission && { ...post.mission, is_saved: saved },
});

/** Question, offre ou mission dans le fil : la même carte que dans Questions, Emplois et Missions. */
export function EntryCard({ post, onChange }: { post: Post; onChange: (post: Post) => void }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { status } = useSession();
    const [error, setError] = useState<string | null>(null);
    const { question, job, mission, organization } = post;
    // Les listes de Questions, Emplois et Missions se reliront à leur prochaine ouverture.
    const staleLists = () => void queryClient.invalidateQueries({ queryKey: (question ? qaKeys : job ? jobKeys : missionKeys).lists(), refetchType: "none" });
    const commitSave = useOptimisticToggle({
        send: (on) => setSaved(post.id, on),
        onResult: (saved: Post) => { onChange(saved); staleLists(); },
        onError: (previous: Post, err: unknown) => { onChange(previous); setError(getErrorMessage(err)); },
    });

    const toggleSaved = () => {
        if (status !== "authenticated") return router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent("/home")}`);
        onChange(withSaved(post, !post.saved));
        setError(null);
        void commitSave(!post.saved, post);
    };

    const target = question ? { type: "question" as const, id: question.id } : job ? { type: "job" as const, id: job.id } : mission && { type: "mission" as const, id: mission.id };
    const menu = target && status !== "loading" && !post.is_author
        ? <SafetyMenu target={{ ...target, author: organization ? undefined : post.author }} /> : null;

    return (
        <div>
            {question && (
                <QuestionCard question={question} canVote onChange={(next) => { onChange({ ...post, question: next }); staleLists(); }} menu={<>
                    <button type="button" onClick={toggleSaved} aria-pressed={post.saved} aria-label="Enregistrer cette question"
                        className={`touch-target transition-colors ${post.saved ? "text-blue-700" : "text-slate-400 hover:text-slate-900"}`}>
                        <Bookmark className="size-3.5" fill={post.saved ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                    {menu}
                </>} />
            )}
            {job && <JobCard job={job} onToggleSave={toggleSaved} menu={menu} />}
            {mission && <MissionCard mission={mission} onToggleSave={toggleSaved} menu={menu} />}
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
        </div>
    );
}
