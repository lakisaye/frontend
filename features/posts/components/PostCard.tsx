"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
    ArrowUpRight, Bookmark, Check, Code2, Copy, ExternalLink, FolderGit2, Heart, Link2, Lock, MessageSquare, MoreHorizontal, Pencil, Terminal, Trash2,
} from "lucide-react";

import { ApiMonogram } from "@/features/apis/components/shared";
import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";
import { getErrorMessage } from "@/lib/api/errors";
import { useOptimisticToggle } from "@/lib/hooks/use-optimistic-toggle";
import { useRouter } from "next/navigation";

import { POST_KINDS, PROJECT_ENTRY_STYLES, timeAgo } from "../constants";
import { deletePost, setLike, setSaved } from "../services/posts-service";
import type { Post } from "../types";
import { PostComments } from "./PostComments";
import { PostImages } from "./PostImages";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const EditPostDialog = dynamic(() => import("./EditPostDialog").then((m) => m.EditPostDialog), { ssr: false });

const KIND_COLOR: Record<string, string> = {
    classic: "text-blue-700",
    code: "text-emerald-700",
    question: "text-indigo-700",
    project: "text-violet-700",
    api: "text-cyan-700",
};

/**
 * Carte d'une publication du fil (design de la maquette, branché au backend).
 * Une entrée de journal de projet affiche en plus son projet, son type et son titre ;
 * `inProject` masque le lien vers le projet (déjà affiché), `actions` ajoute des boutons
 * fournis par la page (ex. « Marquer résolu »).
 */
export function PostCard({ post, onChange, onDelete, onTagClick, defaultCommentsOpen = false, inProject = false, actions }: {
    post: Post;
    onChange: (post: Post) => void;
    onDelete: (id: string) => void;
    onTagClick?: (tag: string) => void;
    defaultCommentsOpen?: boolean;
    inProject?: boolean;
    actions?: ReactNode;
}) {
    const router = useRouter();
    const { status } = useSession();
    const [commentsOpen, setCommentsOpen] = useState(defaultCommentsOpen);
    const [copied, setCopied] = useState<"code" | "link" | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const kind = POST_KINDS.find((k) => k.id === post.kind) ?? POST_KINDS[0];
    const badge = post.kind === "project" ? "Projet" : post.kind === "api" ? "API" : kind.badge;
    const entry = post.project;
    const permalink = `/posts/${post.id}`;

    useEffect(() => {
        if (!menuOpen) return;
        const close = (event: MouseEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) { setMenuOpen(false); setConfirmDelete(false); }
        };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, [menuOpen]);

    const requireLogin = () => {
        if (status === "authenticated") return false;
        router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(permalink)}`);
        return true;
    };

    // Mise à jour optimiste, annulée si le serveur refuse.
    const rollback = (previous: Post, err: unknown) => { onChange(previous); setError(getErrorMessage(err)); };
    const commitLike = useOptimisticToggle({ send: (on) => setLike(post.id, on), onResult: onChange, onError: rollback });
    const commitSave = useOptimisticToggle({ send: (on) => setSaved(post.id, on), onResult: onChange, onError: rollback });

    const toggle = (field: "liked" | "saved") => {
        if (requireLogin()) return;
        const on = !post[field];
        const optimistic = field === "liked"
            ? { ...post, liked: on, likes_count: post.likes_count + (on ? 1 : -1) }
            : { ...post, saved: on };
        onChange(optimistic);
        setError(null);
        void (field === "liked" ? commitLike : commitSave)(on, post);
    };

    const copy = (what: "code" | "link") => {
        const text = what === "code" ? post.code ?? "" : new URL(permalink, window.location.origin).toString();
        void navigator.clipboard?.writeText(text).catch(() => {});
        setCopied(what);
        setTimeout(() => setCopied(null), 2000);
    };

    const remove = async () => {
        try {
            await deletePost(post.id);
            onDelete(post.id);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const author = post.author;
    return (
        <article aria-labelledby={`post-${post.id}-author`}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300/90">
            {/* En-tête auteur + métadonnées */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                    <Link href={`/profile/${author.username}`} className="shrink-0" tabIndex={-1} aria-hidden="true">
                        <ProfileAvatar name={author.display_name} src={author.avatar} size="md" />
                    </Link>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <Link id={`post-${post.id}-author`} href={`/profile/${author.username}`}
                                className="font-display text-sm font-semibold text-slate-900 hover:text-blue-700">
                                {author.display_name}
                            </Link>
                            <span className="text-xs text-slate-500">@{author.username}</span>
                            {author.headline && (
                                <>
                                    <span aria-hidden="true" className="text-slate-300">·</span>
                                    <span className="max-w-56 truncate text-xs text-slate-500">{author.headline}</span>
                                </>
                            )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                            <span className={`font-medium ${KIND_COLOR[post.kind ?? "classic"]}`}>{badge}</span>
                            <span aria-hidden="true">·</span>
                            <Link href={permalink} className="hover:underline">
                                <time dateTime={post.created_at} title={new Date(post.created_at).toLocaleString("fr-FR")}>
                                    {timeAgo(post.created_at)}
                                </time>
                            </Link>
                            {post.edited_at && <span className="text-slate-400">· modifiée</span>}
                        </div>
                    </div>
                </div>

                {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}

                {post.is_author && (
                    <div ref={menuRef} className="relative shrink-0">
                        <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-label="Options de la publication"
                            aria-expanded={menuOpen} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                            <MoreHorizontal className="size-4" />
                        </button>
                        {menuOpen && (
                            <div role="menu" className="absolute right-0 z-20 mt-1 w-52 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setEditing(true); }}
                                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100">
                                    <Pencil className="size-3.5" /> Modifier
                                </button>
                                <button type="button" role="menuitem"
                                    onClick={() => (confirmDelete ? void remove() : setConfirmDelete(true))}
                                    className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs ${confirmDelete ? "bg-red-600 font-semibold text-white" : "text-red-600 hover:bg-red-50"}`}>
                                    <Trash2 className="size-3.5" /> {confirmDelete ? "Confirmer la suppression" : "Supprimer"}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {entry && <ProjectEntryHeading entry={entry} inProject={inProject} />}

            {/* Corps */}
            <p className={`${entry ? "mt-1.5" : "mt-4"} text-[15px] leading-relaxed break-words whitespace-pre-line text-slate-800`}>{post.content}</p>

            {post.hashtags.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
                    {post.hashtags.map((tag) => onTagClick ? (
                        <button key={tag} type="button" onClick={() => onTagClick(tag)} className="transition-colors hover:text-blue-700 hover:underline">
                            #{tag}
                        </button>
                    ) : (
                        <Link key={tag} href={`/home?tag=${encodeURIComponent(tag)}`} className="transition-colors hover:text-blue-700">#{tag}</Link>
                    ))}
                </div>
            )}

            {entry?.test_url && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/50 px-3.5 py-2.5 text-xs">
                    <span className="min-w-0 truncate font-mono text-slate-700">{entry.test_url}</span>
                    <a href={entry.test_url} target="_blank" rel="noreferrer noopener"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-700 hover:underline">
                        Ouvrir le lien de test <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                </div>
            )}

            {post.api && <ApiAnnouncement api={post.api} />}

            {(post.kind === "code" || post.kind === "project") && post.code && (
                <div className="mt-4 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                    <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-2 font-mono">
                            <Terminal className="size-3.5 text-orange-400" aria-hidden="true" />
                            {post.code_filename || "extrait"}
                        </span>
                        <div className="flex items-center gap-3">
                            {post.code_language && <span className="font-mono text-slate-400">{post.code_language}</span>}
                            <button type="button" onClick={() => copy("code")}
                                className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 transition-colors hover:bg-slate-700">
                                {copied === "code"
                                    ? <><Check className="size-3 text-emerald-400" aria-hidden="true" /> Copié</>
                                    : <><Copy className="size-3" aria-hidden="true" /> Copier</>}
                            </button>
                        </div>
                    </div>
                    <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200"><code>{post.code}</code></pre>
                </div>
            )}

            <PostImages images={post.images} />

            {/* Barre d'interactions */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-600 tabular-nums">
                <div className="flex items-center gap-5">
                    <button type="button" onClick={() => toggle("liked")} aria-pressed={post.liked}
                        className={`inline-flex items-center gap-1.5 transition-colors ${post.liked ? "font-semibold text-orange-600" : "hover:text-orange-600"}`}>
                        <Heart className={`size-4 text-orange-600 ${post.liked ? "fill-orange-600" : ""}`} aria-hidden="true" />
                        <span>{post.likes_count} J&apos;aime</span>
                    </button>
                    <button type="button" onClick={() => setCommentsOpen((o) => !o)} aria-expanded={commentsOpen}
                        className={`inline-flex items-center gap-1.5 transition-colors ${commentsOpen ? "font-semibold text-blue-700" : "hover:text-blue-700"}`}>
                        <MessageSquare className="size-4" aria-hidden="true" />
                        <span>{post.comments_count} Commentaire{post.comments_count > 1 ? "s" : ""}</span>
                    </button>
                    <button type="button" onClick={() => copy("link")} className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-900">
                        {copied === "link" ? <Check className="size-4 text-emerald-600" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
                        <span>{copied === "link" ? "Lien copié" : "Partager"}</span>
                    </button>
                </div>
                <button type="button" onClick={() => toggle("saved")} aria-pressed={post.saved} aria-label="Enregistrer la publication"
                    className={`inline-flex items-center gap-1 transition-colors ${post.saved ? "font-semibold text-blue-700" : "hover:text-slate-900"}`}>
                    <Bookmark className={`size-4 ${post.saved ? "fill-blue-700 text-blue-700" : ""}`} aria-hidden="true" />
                    <span className="hidden sm:inline">{post.saved ? "Enregistré" : "Enregistrer"}</span>
                </button>
            </div>

            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}

            {commentsOpen && (
                <PostComments post={post}
                    onCountChange={(delta) => onChange({ ...post, comments_count: post.comments_count + delta })} />
            )}

            {editing && <EditPostDialog post={post} onClose={() => setEditing(false)} onSaved={onChange} />}
        </article>
    );
}

/** Carte de l'API annoncée (publication ou nouvelle version), avec lien vers sa fiche. */
function ApiAnnouncement({ api }: { api: NonNullable<Post["api"]> }) {
    return (
        <Link href={`/apis/${api.slug}`}
            className="mt-3 flex items-center gap-3 rounded-xl border border-cyan-200 bg-cyan-50/40 p-3.5 transition-colors hover:border-cyan-300 hover:bg-cyan-50">
            <ApiMonogram name={api.name} tone={api.tone} />
            <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-cyan-800">
                    <Code2 className="size-3.5" aria-hidden="true" /> {api.kind_label}
                    <span className="font-mono text-slate-600">{api.version}</span>
                </span>
                <span className="block truncate font-display text-sm font-semibold text-slate-900">{api.name}</span>
                <span className="block truncate text-xs text-slate-600">{api.tagline}</span>
                <span className="text-[11px] text-slate-500">{api.protocol_label} · {api.category_label}</span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-cyan-700" aria-hidden="true" />
        </Link>
    );
}

/** Projet, type, version, statut et titre d'une entrée de journal (maquette « Projets »). */
function ProjectEntryHeading({ entry, inProject }: { entry: NonNullable<Post["project"]>; inProject: boolean }) {
    const style = PROJECT_ENTRY_STYLES[entry.kind] ?? PROJECT_ENTRY_STYLES.evolution;
    const KindIcon = style.Icon;
    return (
        <div className="mt-3.5">
            {!inProject && (
                <Link href={`/projects/${entry.slug}`}
                    className="mb-2 inline-flex max-w-full items-center gap-1.5 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-800 transition-colors hover:border-violet-300">
                    <FolderGit2 className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{entry.name}</span>
                    {entry.visibility === "private" && <Lock className="size-3 shrink-0" aria-label="Projet privé" />}
                </Link>
            )}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className={`inline-flex items-center gap-1 font-semibold ${style.color}`}>
                    <KindIcon className="size-3.5" aria-hidden="true" /> {entry.kind_label}
                </span>
                {entry.version_tag && (
                    <><span aria-hidden="true" className="text-slate-300">·</span><span className="font-mono font-semibold text-slate-700">{entry.version_tag}</span></>
                )}
                {entry.kind === "problem" && (
                    <><span aria-hidden="true" className="text-slate-300">·</span>
                        <span className={`font-semibold ${entry.resolved ? "text-emerald-700" : "text-orange-600"}`}>{entry.resolved ? "Résolu" : "Ouvert"}</span></>
                )}
            </div>
            <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">{entry.title}</h3>
        </div>
    );
}
