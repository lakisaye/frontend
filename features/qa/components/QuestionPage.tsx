"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Bug, CheckCircle2, Code2, Eye, MessageSquare, Pencil, Sparkles, Terminal, Trash2, Users } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { Modal } from "@/components/forms/Modal";
import { useSession } from "@/features/auth/components/SessionProvider";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { loadStatus } from "@/lib/api/query-status";
import { DetailSkeleton } from "@/components/shared/skeletons";

import { plural, QUESTION_KINDS } from "../constants";
import {
    acceptAnswer, addAnswer, deleteQuestion, voteQuestion,
} from "../services/qa-service";
import { questionThreadQuery } from "../queries";
import type { Answer, EcosystemItem, EcosystemKind, Question } from "../types";
import { AnswerCard } from "./AnswerCard";
import { CollaboratorsPanel } from "./CollaboratorsPanel";
import { EcosystemPanel } from "./EcosystemPanel";
import { FollowButton } from "./FollowButton";
import { ReputationBadge } from "./Reputation";
import { VoteControl } from "./VoteControl";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const QuestionComposer = dynamic(() => import("./QuestionComposer").then((m) => m.QuestionComposer), { ssr: false });

type Tab = "answers" | "collaborators" | "ecosystem";

const HASH_TABS: Record<string, Tab> = { "#collaborateurs": "collaborators", "#ameliorations": "ecosystem" };
const tabFromHash = (): Tab => HASH_TABS[window.location.hash] ?? "answers";

/** Écosystème d'une question (/community/questions/[id]) : question, réponses votées, collaborateurs. */
export function QuestionPage({ id }: { id: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const threadKey = questionThreadQuery(id).queryKey;
    const thread = useQuery(questionThreadQuery(id));
    const question = thread.data?.question ?? null;
    const answers = thread.data?.answers ?? [];
    const collaborators = thread.data?.collaborators ?? [];
    const ecosystem = thread.data?.ecosystem ?? [];
    const status = loadStatus(thread);
    const error = thread.error ? getErrorMessage(thread.error) : null;
    // Mises à jour locales du fil en cache (votes, réponses, écosystème…).
    const patch = (change: Partial<{ question: Question; answers: Answer[]; ecosystem: EcosystemItem[] }>) =>
        queryClient.setQueryData(threadKey, (data) => data && { ...data, ...change });
    const setQuestion = (next: Question) => patch({ question: next });
    const setEcosystem = (next: EcosystemItem[]) => patch({ ecosystem: next });
    const setAnswers = (change: (list: Answer[]) => Answer[]) =>
        queryClient.setQueryData(threadKey, (data) => data && { ...data, answers: change(data.answers) });
    const [ecosystemKind, setEcosystemKind] = useState<EcosystemKind>("improvement");
    const [tab, setTab] = useState<Tab>(() => (typeof window !== "undefined" ? tabFromHash() : "answers"));
    const [editing, setEditing] = useState(false);

    useEffect(() => {
        // Lien direct vers l'onglet (#collaborateurs), y compris sans rechargement de la page.
        const onHash = () => setTab(tabFromHash());
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);

    if (status === "loading") return <DetailSkeleton label="Chargement de la question" />;
    if (!question) {
        return (
            <div className="mx-auto max-w-2xl px-4 py-16 text-center">
                <h1 className="font-display text-xl font-bold text-slate-900">{status === "error" ? "Erreur de chargement" : "Question introuvable"}</h1>
                <p className="mt-2 text-sm text-slate-500">{error ?? "Elle a peut-être été supprimée, ou elle est réservée aux membres d'un collectif."}</p>
                <Link href="/community?space=questions" className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">← Questions & Réponses</Link>
            </div>
        );
    }

    const kind = QUESTION_KINDS[question.kind ?? "question"];
    const back = question.collective
        ? { href: `/community/${question.collective.slug}?tab=qa`, label: `Q&R de ${question.collective.name}` }
        : { href: "/community?space=questions", label: "Retour aux questions" };
    const refresh = () => void queryClient.invalidateQueries({ queryKey: threadKey });
    const activeCollaborators = collaborators.filter((c) => c.status === "active").length;
    const participants = [question.author, ...answers.map((a) => a.author), ...collaborators.filter((c) => c.status === "active").map((c) => c.user)]
        .filter((u, i, all) => all.findIndex((x) => x.id === u.id) === i);

    const accept = async (answer: Answer) => {
        const updated = await acceptAnswer(question.id, answer.is_accepted ? null : answer.id);
        setQuestion(updated);
        setAnswers((list) => {
            const next = list.map((a) => ({ ...a, is_accepted: a.id === updated.accepted_answer }));
            return [...next.filter((a) => a.is_accepted), ...next.filter((a) => !a.is_accepted)];
        });
    };

    return (
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href={back.href} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700">
                    <ArrowLeft className="size-4" aria-hidden="true" /> {back.label}
                </Link>
                <div className="flex items-center gap-2">
                    <FollowButton questionId={question.id} following={question.following} onChange={(following) => setQuestion({ ...question, following })} />
                    {question.can_participate && (
                        <button type="button" onClick={() => { setEcosystemKind("bug"); setTab("ecosystem"); }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100">
                            <Bug className="size-3.5" aria-hidden="true" /> Signaler un bug
                        </button>
                    )}
                    {question.is_author && (
                        <button type="button" onClick={() => setEditing(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                        </button>
                    )}
                    {question.can_moderate && (
                        <ConfirmButton confirmLabel="Confirmer la suppression"
                            onConfirm={() => void deleteQuestion(question.id).then(() => router.replace(back.href))}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            armedClassName="bg-red-600 text-white hover:bg-red-700">
                            <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer
                        </ConfirmButton>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-8">
                    {/* Question */}
                    <article className={`flex gap-5 rounded-xl border bg-white p-6 ${question.is_resolved ? "border-emerald-200" : "border-slate-200"}`}>
                        <VoteControl label="la question" score={question.score} myVote={question.my_vote}
                            blockedReason={question.is_author ? "Vous ne pouvez pas voter pour votre propre question." : question.can_participate ? null : "Rejoignez le collectif pour voter."}
                            onVote={(value) => voteQuestion(question.id, value)}
                            onChange={(r) => setQuestion({ ...question, score: r.score, my_vote: r.my_vote })} />
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <Link href={`/profile/${question.author.username}`} className="group flex items-center gap-3">
                                    <ProfileAvatar name={question.author.display_name} src={question.author.avatar} />
                                    <span>
                                        <span className="flex flex-wrap items-center gap-x-2 text-xs">
                                            <span className="font-semibold text-slate-900 group-hover:text-blue-700">{question.author.display_name}</span>
                                            <ReputationBadge reputation={question.author.reputation} />
                                            <span className="text-slate-400">@{question.author.username}</span>
                                            <span className="text-slate-300">·</span>
                                            <span className="text-slate-500">{timeAgo(question.created_at)}{question.edited_at ? " · modifiée" : ""}</span>
                                        </span>
                                        <span className={`mt-0.5 inline-flex items-center gap-1 text-xs font-medium ${kind.tone}`}>
                                            <kind.icon className="size-3" aria-hidden="true" /> {kind.label} · {question.collective ? `Collectif ${question.collective.name}` : "Public Sangisa"}
                                        </span>
                                    </span>
                                </Link>
                                {question.is_resolved ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                        <CheckCircle2 className="size-4" aria-hidden="true" /> Résolue
                                    </span>
                                ) : <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600">Ouverte</span>}
                            </div>
                            <h1 className="mt-4 font-display text-xl font-bold text-slate-900 sm:text-2xl">{question.title}</h1>
                            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-700">{question.body}</p>
                            {question.code && (
                                <div className="mt-4 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                                    <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 font-mono text-[11px] text-slate-400">
                                        <span className="inline-flex items-center gap-1.5"><Terminal className="size-3 text-orange-400" aria-hidden="true" /> {question.code_filename || "extrait"}</span>
                                        <span>{question.code_language}</span>
                                    </div>
                                    <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200"><code>{question.code}</code></pre>
                                </div>
                            )}
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                <div className="flex flex-wrap gap-x-3 gap-y-1">
                                    {question.technologies.map((t) => <span key={t.id} className="font-medium text-slate-600">#{t.name}</span>)}
                                </div>
                                <span className="inline-flex items-center gap-1 tabular-nums"><Eye className="size-3.5" aria-hidden="true" /> {plural(question.views_count ?? 0, "vue")}</span>
                            </div>
                        </div>
                    </article>

                    {/* Écosystème */}
                    <div role="tablist" aria-label="Écosystème de la question" className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium">
                        {([
                            ["answers", `Réponses & solutions (${answers.length})`, MessageSquare],
                            ["collaborators", `Collaborateurs (${activeCollaborators})`, Users],
                            ["ecosystem", `Améliorations & bugs (${ecosystem.length})`, Sparkles],
                        ] as const).map(([value, label, Icon]) => (
                            <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)}
                                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 whitespace-nowrap transition-colors ${
                                    tab === value ? "bg-blue-700 font-semibold text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                <Icon className="size-3.5" aria-hidden="true" /> {label}
                            </button>
                        ))}
                    </div>

                    {tab === "answers" ? (
                        <div className="space-y-4">
                            {answers.length === 0 && (
                                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                                    <Sparkles className="mx-auto mb-2 size-6 text-blue-500" aria-hidden="true" />
                                    Personne n&apos;a encore répondu. Soyez le premier à proposer une solution !
                                </div>
                            )}
                            {answers.map((answer) => (
                                <AnswerCard key={answer.id} answer={answer} canParticipate={question.can_participate}
                                    canAccept={question.is_author && question.can_participate} onAccept={accept}
                                    onChange={(a) => setAnswers((list) => list.map((x) => (x.id === a.id ? a : x)))}
                                    onDelete={(answerId) => { setAnswers((list) => list.filter((a) => a.id !== answerId)); refresh(); }} />
                            ))}
                            <AnswerForm question={question} onAdded={(a) => setAnswers((list) => [...list, a])} />
                        </div>
                    ) : tab === "collaborators" ? (
                        <CollaboratorsPanel question={question} collaborators={collaborators} onChange={refresh} />
                    ) : (
                        <EcosystemPanel question={question} items={ecosystem} kind={ecosystemKind} onKind={setEcosystemKind} onChange={setEcosystem} />
                    )}
                </div>

                <aside className="space-y-5 lg:col-span-4" aria-label="À propos de la question">
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-display text-sm font-semibold text-slate-900">En un coup d&apos;œil</h2>
                        <dl className="mt-3 grid grid-cols-2 gap-3 text-center tabular-nums">
                            {([["Score", question.score], ["Réponses", answers.length], ["Collaborateurs", activeCollaborators], ["Vues", question.views_count ?? 0]] as const).map(([label, value]) => (
                                <div key={label} className="rounded-lg bg-slate-50 py-2.5">
                                    <dd className="font-display text-lg font-bold text-slate-900">{value}</dd>
                                    <dt className="text-[11px] text-slate-500">{label}</dt>
                                </div>
                            ))}
                        </dl>
                    </section>
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-display text-sm font-semibold text-slate-900">Participants</h2>
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {participants.map((u) => (
                                <li key={u.id}>
                                    <Link href={`/profile/${u.username}`} title={u.display_name}><ProfileAvatar name={u.display_name} src={u.avatar} size="sm" /></Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                </aside>
            </div>

            <Modal open={editing} onClose={() => setEditing(false)} title="Modifier la question" size="lg">
                {editing && (
                    <QuestionComposer question={question} onCancel={() => setEditing(false)}
                        onDone={(updated) => { setQuestion(updated); setEditing(false); }} />
                )}
            </Modal>
        </div>
    );
}

/** Zone « Votre réponse » (participants) ; invite à se connecter ou à rejoindre sinon. */
function AnswerForm({ question, onAdded }: { question: Question; onAdded: (answer: Answer) => void }) {
    const { status, user } = useSession();
    const pathname = usePathname();
    const [body, setBody] = useState("");
    const [showCode, setShowCode] = useState(false);
    const [code, setCode] = useState("");
    const [filename, setFilename] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (status !== "authenticated") {
        return (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-600">
                <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="font-semibold text-blue-700 hover:underline">Connectez-vous</Link> pour proposer une réponse.
            </p>
        );
    }
    if (!question.can_participate) {
        return (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-600">
                Rejoignez le collectif{question.collective ? ` ${question.collective.name}` : ""} pour répondre.
            </p>
        );
    }

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!body.trim()) return;
        setPending(true);
        setError(null);
        try {
            onAdded(await addAnswer(question.id, { body: body.trim(), code: showCode ? code : "", code_filename: showCode ? filename : "" }));
            setBody(""); setCode(""); setFilename(""); setShowCode(false);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <form onSubmit={(e) => void submit(e)} aria-label="Votre réponse" className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
                <ProfileAvatar name={user?.display || user?.username || ""} size="sm" />
                <div className="flex-1 space-y-2">
                    <h3 className="font-display text-sm font-semibold text-slate-900">Votre réponse</h3>
                    <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={10000} aria-label="Votre réponse"
                        placeholder="Expliquez votre solution, étape par étape…"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
                    {showCode && (
                        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                            <input value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="Fichier (facultatif)" aria-label="Fichier de la solution"
                                className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs focus:outline-none" />
                            <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={5} placeholder="Collez un extrait de code ou de configuration…" aria-label="Code de la solution"
                                className="w-full rounded-md border border-slate-200 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 focus:outline-none" />
                        </div>
                    )}
                    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                    <div className="flex items-center justify-between">
                        <button type="button" onClick={() => setShowCode((s) => !s)} aria-pressed={showCode}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${showCode ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-100"}`}>
                            <Code2 className="size-3.5" aria-hidden="true" /> Code
                        </button>
                        <button type="submit" disabled={pending || !body.trim()}
                            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                            {pending ? "Publication…" : "Publier ma réponse"}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}
