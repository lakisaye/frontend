"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, Bookmark, CalendarClock, Check, CircleCheck, FileText, MapPin, MessageSquare, Share2, Users } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { deadlineLabel, formatCompensation } from "@/features/missions/constants";
import { SafetyMenu } from "@/features/moderation";
import { formatDate, formatSalary } from "@/features/opportunities/constants";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";
import { useOptimisticToggle } from "@/lib/hooks/use-optimistic-toggle";
import { useShare } from "@/lib/hooks/use-share";

import { timeAgo } from "../constants";
import { setSaved } from "../services/posts-service";
import type { Post } from "../types";

interface Entry {
    type: "question" | "job" | "mission";
    id: string;
    badge: string;
    color: string;
    title: string;
    text: string;
    href: string;
    action: string;
    facts: { icon: ReactNode; label: string }[];
    technologies: string[];
    resolved: boolean;
}

const icon = "size-3.5 shrink-0 text-slate-400";

/** Question, offre ou mission présentée par cette entrée du fil ; null pour une publication ordinaire. */
export function entryOf(post: Post): Entry | null {
    const { question, job, mission } = post;
    if (question) {
        const count = question.answers_count;
        return {
            type: "question", id: question.id, badge: question.kind_label, color: "text-indigo-700", title: question.title, text: question.excerpt,
            href: `/community/questions/${question.id}`, action: "Répondre", resolved: question.is_resolved,
            facts: [{ icon: <MessageSquare className={icon} aria-hidden="true" />, label: count ? `${count} réponse${count > 1 ? "s" : ""}` : "Aucune réponse" }],
            technologies: question.technologies.map((t) => t.name),
        };
    }
    if (job) {
        const paid = Boolean(job.salary_min || job.salary_max || job.salary_negotiable);
        return {
            type: "job", id: job.id, badge: "Offre d'emploi", color: "text-emerald-700", title: job.title, text: job.summary,
            href: `/opportunites/emplois/${job.id}`, action: "Voir l'offre", resolved: false,
            facts: [
                { icon: <FileText className={icon} aria-hidden="true" />, label: job.contract_label },
                { icon: <MapPin className={icon} aria-hidden="true" />, label: `${job.location} · ${job.work_mode_label}` },
                ...(paid ? [{ icon: <Banknote className={icon} aria-hidden="true" />, label: formatSalary(job) }] : []),
                ...(job.deadline ? [{ icon: <CalendarClock className={icon} aria-hidden="true" />, label: `Jusqu'au ${formatDate(job.deadline)}` }] : []),
            ],
            technologies: job.technologies.map((t) => t.name),
        };
    }
    if (mission) {
        const deadline = deadlineLabel(mission.proposal_deadline, undefined, mission.mode === "competition");
        return {
            type: "mission", id: mission.id, badge: "Mission", color: "text-violet-700", title: mission.title, text: mission.summary,
            href: `/opportunites/missions/${mission.id}`, action: "Voir la mission", resolved: false,
            facts: [
                { icon: <Banknote className={icon} aria-hidden="true" />, label: formatCompensation(mission) },
                { icon: <Users className={icon} aria-hidden="true" />, label: mission.mode_label },
                ...(deadline ? [{ icon: <CalendarClock className={icon} aria-hidden="true" />, label: deadline }] : []),
            ],
            technologies: mission.technologies.map((t) => t.name),
        };
    }
    return null;
}

/** Entrée du fil qui renvoie à une question, une offre ou une mission : la discussion reste sur sa page. */
export function EntryCard({ post, entry, onChange }: { post: Post; entry: Entry; onChange: (post: Post) => void }) {
    const router = useRouter();
    const { status } = useSession();
    const { share, copied } = useShare();
    const [error, setError] = useState<string | null>(null);
    const { author, organization } = post;
    const profile = organization ? `/organizations/${organization.slug}` : `/profile/${author.username}`;
    const commitSave = useOptimisticToggle({
        send: (on) => setSaved(post.id, on),
        onResult: onChange,
        onError: (previous: Post, err: unknown) => { onChange(previous); setError(getErrorMessage(err)); },
    });

    const toggleSaved = () => {
        if (status !== "authenticated") return router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(entry.href)}`);
        onChange({ ...post, saved: !post.saved });
        setError(null);
        void commitSave(!post.saved, post);
    };

    return (
        <article aria-labelledby={`post-${post.id}-title`} className="surface p-5">
            <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                    <Link href={profile} className="shrink-0" tabIndex={-1} aria-hidden="true">
                        <ProfileAvatar name={author.display_name} src={author.avatar} size="md" />
                    </Link>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <Link href={profile} className="font-display text-sm font-semibold text-slate-900 hover:text-blue-700">{author.display_name}</Link>
                            {author.username && <span className="text-xs text-slate-500">@{author.username}</span>}
                            {author.headline && <span className="max-w-56 truncate text-xs text-slate-500">{author.headline}</span>}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                            <span className={`font-medium ${entry.color}`}>{entry.badge}</span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={post.created_at} title={new Date(post.created_at).toLocaleString("fr-FR")}>{timeAgo(post.created_at)}</time>
                        </div>
                    </div>
                </div>
                {status !== "loading" && !post.is_author && (
                    <SafetyMenu target={{ type: entry.type, id: entry.id, author: organization ? undefined : author }} />
                )}
            </div>

            <h3 id={`post-${post.id}-title`} className="mt-4 font-display text-base font-semibold break-words text-slate-900">
                <Link href={entry.href} className="hover:text-blue-700">{entry.title}</Link>
                {entry.resolved && (
                    <span className="ml-2 inline-flex items-center gap-1 align-middle font-sans text-xs font-semibold text-emerald-700">
                        <CircleCheck className="size-3.5" aria-hidden="true" /> Résolue
                    </span>
                )}
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed break-words text-slate-700">{entry.text}</p>

            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                {entry.facts.map((fact) => <li key={fact.label} className="inline-flex items-center gap-1.5">{fact.icon} {fact.label}</li>)}
            </ul>
            {entry.technologies.length > 0 && (
                <ul aria-label="Technologies" className="mt-3 flex flex-wrap gap-1.5">
                    {entry.technologies.slice(0, 5).map((name) => (
                        <li key={name} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{name}</li>
                    ))}
                </ul>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                <Link href={entry.href} className="touch-target inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
                    {entry.action} <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <div className="flex items-center gap-5">
                    <button type="button" onClick={() => void share({ url: entry.href, title: entry.title, text: entry.text })} aria-label="Partager"
                        className="touch-target inline-flex items-center gap-1.5 transition-colors hover:text-slate-900">
                        {copied ? <Check className="size-4 text-emerald-600" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
                        <span className="hidden sm:inline">{copied ? "Lien copié" : "Partager"}</span>
                    </button>
                    <button type="button" onClick={toggleSaved} aria-pressed={post.saved} aria-label="Enregistrer"
                        className={`touch-target inline-flex items-center gap-1 transition-colors ${post.saved ? "font-semibold text-blue-700" : "hover:text-slate-900"}`}>
                        <Bookmark className={`size-4 ${post.saved ? "fill-blue-700 text-blue-700" : ""}`} aria-hidden="true" />
                        <span className="hidden sm:inline">{post.saved ? "Enregistré" : "Enregistrer"}</span>
                    </button>
                </div>
            </div>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
        </article>
    );
}
