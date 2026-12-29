"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Archive, BookOpen, Globe, HelpCircle, Lock, MessageSquare, MessagesSquare, Settings, Users } from "lucide-react";

import { PostBody } from "@/features/posts/components/PostBody";
import { ProfileAvatar } from "@/features/profiles";
import { QaBoard } from "@/features/qa";
import { getErrorMessage } from "@/lib/api/errors";
import { loadStatus } from "@/lib/api/query-status";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { ShareButton } from "@/components/shared/ShareButton";
import { excerpt } from "@/lib/seo/text";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { COVER_TONES, JOIN_MODES, plural } from "../constants";
import { collectiveContributorsQuery, collectiveKeys, collectiveQuery } from "../queries";
import type { Collective, CollectiveContributor } from "../types";
import { AboutTab } from "./AboutTab";
import { DiscussionsTab, LockedContent } from "./DiscussionsTab";
import { MembersTab } from "./MembersTab";
import { ResourcesTab } from "./ResourcesTab";
import { TransferBanner } from "./TransferBanner";
import { CollectiveBadge, FacePile, JoinButton } from "./shared";

type Tab = "discussions" | "qa" | "resources" | "members" | "about";

/** Page d'un collectif (/community/[slug]) : en-tête de la maquette, onglets, colonne sociale. */
export function CollectivePage({ slug }: { slug: string }) {
    const queryClient = useQueryClient();
    const query = useQuery(collectiveQuery(slug));
    const collective = query.data ?? null;
    const status = loadStatus(query);
    const error = query.error ? getErrorMessage(query.error) : null;
    const setCollective = (next: Collective) => queryClient.setQueryData(collectiveQuery(slug).queryKey, next);
    const params = useSearchParams();
    const [tab, setTab] = useState<Tab>(params.get("tab") === "qa" ? "qa" : "discussions");
    const [version, setVersion] = useState(0);


    if (status === "loading") return <DetailSkeleton label="Chargement du collectif" cover />;
    if (status === "not-found" || !collective) {
        return (
            <div className="mx-4 mt-16 max-w-2xl surface px-6 py-12 text-center sm:mx-auto">
                <h1 className="font-display text-xl font-bold text-slate-900">{status === "error" ? "Erreur de chargement" : "Collectif introuvable"}</h1>
                <p className="mt-2 text-sm text-slate-500">{error ?? "Il a peut-être été supprimé, ou il est réservé à ses membres."}</p>
                <Link href="/community" className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">← Tous les collectifs</Link>
            </div>
        );
    }

    const mode = JOIN_MODES[collective.join_mode ?? "open"];
    const isMember = Boolean(collective.viewer.role);
    const locked = !isMember && collective.join_mode !== "open";
    const refresh = () => {
        void queryClient.invalidateQueries({ queryKey: collectiveQuery(slug).queryKey });
        void queryClient.invalidateQueries({ queryKey: collectiveKeys.scope(slug) });
        setVersion((v) => v + 1);
    };
    const tabs: { id: Tab; label: string; icon: typeof MessageSquare }[] = [
        { id: "discussions", label: `Discussions (${collective.posts_count})`, icon: MessageSquare },
        { id: "qa", label: "Questions & Réponses", icon: HelpCircle },
        { id: "resources", label: "Ressources", icon: BookOpen },
        { id: "members", label: `Membres (${collective.members_count})`, icon: Users },
        { id: "about", label: "Présentation & administration", icon: Settings },
    ];
    const join = <JoinButton collective={collective} onChange={setCollective} size="md" />;

    return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            {/* <div className="flex items-center justify-between">
                <Link href="/community" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700">
                    <ArrowLeft className="size-4" aria-hidden="true" /> Tous les collectifs
                </Link>
                <span className="text-xs text-slate-500">{CATEGORIES[collective.category ?? "other"]}</span>
            </div> */}

            <TransferBanner collective={collective} onChanged={refresh} />
            {collective.is_archived && (
                <p className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-700">
                    <Archive className="size-4" aria-hidden="true" /> Ce collectif est archivé : il reste consultable mais n&apos;accepte plus de nouvelles contributions.
                </p>
            )}

            {/* En-tête (maquette) */}
            <section className="overflow-hidden surface">
                <div aria-hidden="true" className={`h-28 w-full bg-gradient-to-r ${COVER_TONES[collective.cover_tone ?? "blue"].cover}`} />
                <div className="px-6 pb-6">
                    <div className="-mt-10 inline-block rounded-2xl bg-white p-1.5 shadow-xs">
                        <CollectiveBadge name={collective.name} tone={collective.cover_tone} size="lg" />
                    </div>
                    <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <div>
                                <h1 className="font-display text-2xl font-bold text-slate-900">{collective.name}</h1>
                                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 tabular-nums">
                                    <span className="font-semibold text-slate-800">{plural(collective.members_count, "membre")}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1">
                                        {collective.join_mode === "invite"
                                            ? <Lock className="size-3.5 text-amber-600" aria-hidden="true" />
                                            : <Globe className="size-3.5 text-slate-400" aria-hidden="true" />}
                                        {mode.visibility}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className={`font-medium ${mode.tone}`}>{mode.label}</span>
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <ShareButton url={`/community/${collective.slug}`} title={`${collective.name} — collectif`}
                                text={excerpt(collective.tagline || collective.description, 120) || undefined} className="px-4 py-2" />
                            {isMember && (
                                <Link href={`/echanges?k=${collective.slug}`} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                                    <MessagesSquare className="size-4" aria-hidden="true" /> Salons
                                </Link>
                            )}
                            {!collective.is_archived && join}
                        </div>
                    </div>
                    {collective.tagline && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-700">{collective.tagline}</p>}
                    <div className="mt-4">
                        <FacePile users={collective.faces} total={collective.members_count} size="md"
                            label={collective.faces.length ? `${collective.faces[0].display_name}${collective.members_count > 1 ? ` et ${plural(collective.members_count - 1, "autre")} en font partie` : " en fait partie"}` : undefined} />
                    </div>

                    <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="min-w-0">
                        <TabsList variant="primary" aria-label="Sections du collectif" className="mt-6 overflow-x-auto border-t border-slate-100 pt-4 text-xs font-medium">
                            {tabs.map(({ id, label, icon: Icon }) => (
                                <TabsTrigger key={id} value={id}>
                                    <Icon className="size-3.5" aria-hidden="true" /> {label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-8">
                    {locked && (tab === "discussions" || tab === "qa" || tab === "resources") ? (
                        <LockedContent collective={collective} action={join} />
                    ) : tab === "discussions" ? (
                        <DiscussionsTab key={version} collective={collective} onActivity={() => setCollective({ ...collective, posts_count: collective.posts_count + 1 })} />
                    ) : tab === "qa" ? (
                        <QaBoard collective={{
                            slug: collective.slug, name: collective.name, isPrivate: collective.join_mode === "invite",
                            canParticipate: isMember && !collective.is_archived, joinAction: collective.is_archived ? undefined : join,
                        }} />
                    ) : tab === "resources" ? (
                        <ResourcesTab collective={collective} />
                    ) : tab === "members" ? (
                        <MembersTab collective={collective} onChange={refresh} />
                    ) : (
                        <AboutTab collective={collective} onChange={(next) => { setCollective(next); refresh(); }} />
                    )}
                </div>

                <aside className="space-y-5 lg:col-span-4" aria-label="À propos du collectif">
                    <ActiveMembers slug={collective.slug} hidden={locked} />
                    {collective.rules && (
                        <section className="surface p-5">
                            <h2 className="font-display text-sm font-semibold text-slate-900">Règles du collectif</h2>
                            <PostBody content={collective.rules} contentJson={collective.rules_json}
                                className="mt-3 text-xs leading-relaxed text-slate-600" />
                        </section>
                    )}
                    {collective.technologies.length > 0 && (
                        <section className="surface p-5">
                            <h2 className="font-display text-sm font-semibold text-slate-900">Technologies</h2>
                            <ul className="mt-3 flex flex-wrap gap-1.5">
                                {collective.technologies.map((t) => (
                                    <li key={t.id}><Link href={`/technologies?search=${encodeURIComponent(t.name)}`} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700">{t.name}</Link></li>
                                ))}
                            </ul>
                        </section>
                    )}
                </aside>
            </div>
        </div>
    );
}

/** « Membres actifs » : qui fait vivre le collectif (discussions + commentaires). */
function ActiveMembers({ slug, hidden }: { slug: string; hidden: boolean }) {
    const items: CollectiveContributor[] = useQuery({ ...collectiveContributorsQuery(slug), enabled: !hidden }).data ?? [];
    if (hidden || items.length === 0) return null;
    return (
        <section className="surface p-5">
            <h2 className="font-display text-sm font-semibold text-slate-900">Membres actifs</h2>
            <ul className="mt-3 space-y-3">
                {items.map((c) => (
                    <li key={c.id}>
                        <Link href={`/profile/${c.user.username}`} className="group flex items-center gap-2.5">
                            <ProfileAvatar name={c.user.display_name} src={c.user.avatar} size="sm" />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700">{c.user.display_name}</span>
                                <span className="block text-[11px] text-slate-500">{c.activity} contribution{c.activity > 1 ? "s" : ""}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
