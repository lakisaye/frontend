"use client";

import Link from "next/link";
import { CheckCircle2, Eye, MessageSquare, Sparkles, Terminal, Users } from "lucide-react";

import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";

import { plural, QUESTION_KINDS, questionHref } from "../constants";
import { voteQuestion } from "../services/qa-service";
import type { QuestionSummary } from "../types";
import { FollowButton } from "./FollowButton";
import { ReputationBadge } from "./Reputation";
import { VoteControl } from "./VoteControl";

/** Carte d'une question (maquette Q&R) : vote à gauche, statut, extrait, code, technologies. */
export function QuestionCard({ question, canVote, onChange, onTechnology }: {
    question: QuestionSummary;
    canVote: boolean;
    onChange: (question: QuestionSummary) => void;
    onTechnology?: (slug: string) => void;
}) {
    const kind = QUESTION_KINDS[question.kind ?? "question"];
    const href = questionHref(question.id);
    return (
        <article aria-label={question.title}
            className={`flex gap-4 rounded-xl border bg-white shadow-card p-5 transition-shadow hover:shadow-card-hover ${question.is_resolved ? "border-emerald-200" : "border-slate-200"}`}>
            <VoteControl label={`la question « ${question.title} »`} score={question.score} myVote={question.my_vote}
                blockedReason={question.is_author ? "Vous ne pouvez pas voter pour votre propre question." : canVote ? null : "Rejoignez le collectif pour voter."}
                onVote={(value) => voteQuestion(question.id, value)}
                onChange={(result) => onChange({ ...question, score: result.score, my_vote: result.my_vote })} />

            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <ProfileAvatar name={question.author.display_name} src={question.author.avatar} size="sm" />
                        <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-x-2 text-xs">
                                <Link href={`/profile/${question.author.username}`} className="font-semibold text-slate-900 hover:text-blue-700">{question.author.display_name}</Link>
                                <ReputationBadge reputation={question.author.reputation} />
                                <span className="text-slate-400">@{question.author.username}</span>
                                <span aria-hidden="true" className="text-slate-300">·</span>
                                <span className="text-slate-500">{timeAgo(question.created_at)}</span>
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px]">
                                <span className={`inline-flex items-center gap-1 font-medium ${kind.tone}`}>
                                    <kind.icon className="size-3" aria-hidden="true" /> {kind.label}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">·</span>
                                {question.is_resolved ? (
                                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                        <CheckCircle2 className="size-3" aria-hidden="true" /> Résolue
                                    </span>
                                ) : (
                                    <span className="font-medium text-orange-600">
                                        Ouverte{question.answers_count === 0 ? " · En attente de réponse" : ""}
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                    <FollowButton questionId={question.id} following={question.following} compact
                        onChange={(following) => onChange({ ...question, following })} />
                </div>

                <h2 className="mt-3 font-display text-lg leading-snug font-semibold text-slate-900">
                    <Link href={href} className="hover:text-blue-700">{question.title}</Link>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{question.excerpt}</p>

                {question.code && (
                    <div className="mt-3 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-1.5 font-mono text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                                <Terminal className="size-3 text-orange-400" aria-hidden="true" /> {question.code_filename || "extrait"}
                            </span>
                            <span>{question.code_language}</span>
                        </div>
                        <pre className="max-h-40 overflow-hidden p-3.5 font-mono text-xs leading-relaxed text-slate-200"><code>{question.code}</code></pre>
                    </div>
                )}

                {question.technologies.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
                        {question.technologies.map((t) => (
                            <button key={t.id} type="button" onClick={() => onTechnology?.(t.slug)} className="hover:text-blue-700">#{t.name}</button>
                        ))}
                    </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
                    <div className="flex items-center gap-4">
                        <Link href={href} className={`inline-flex items-center gap-1.5 hover:text-slate-900 ${question.is_resolved ? "font-semibold text-emerald-700" : ""}`}>
                            <MessageSquare className="size-3.5" aria-hidden="true" /> {plural(question.answers_count, "réponse")}
                        </Link>
                        <Link href={`${href}#collaborateurs`} className="inline-flex items-center gap-1.5 hover:text-slate-900" title="Collaborateurs">
                            <Users className="size-3.5" aria-hidden="true" /> {question.collaborators_count}
                        </Link>
                        {question.ecosystem_count > 0 && (
                            <Link href={`${href}#ameliorations`} className="inline-flex items-center gap-1.5 hover:text-slate-900" title="Améliorations & bugs">
                                <Sparkles className="size-3.5" aria-hidden="true" /> {question.ecosystem_count}
                            </Link>
                        )}
                        <span className="inline-flex items-center gap-1 text-slate-400" title="Vues">
                            <Eye className="size-3.5" aria-hidden="true" /> {question.views_count ?? 0}
                        </span>
                    </div>
                    <Link href={href} className="font-semibold whitespace-nowrap text-blue-700 hover:underline">
                        Ouvrir l&apos;écosystème Q&amp;R →
                    </Link>
                </div>
            </div>
        </article>
    );
}
