"use client";

import { useState } from "react";
import Link from "next/link";
import { Building, Calendar, ExternalLink, Globe, MapPin, Users } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Hint } from "@/components/shared/Hint";
import { ShareButton } from "@/components/shared/ShareButton";
import { excerpt } from "@/lib/seo/text";
import { OrganizationApis } from "@/features/apis/components/OrganizationApis";
import { ProfileAvatar } from "@/features/profiles";

import { ORGANIZATION_KINDS, prettyWebsite } from "../constants";
import { useOrganization } from "../hooks/use-organization";
import type { Membership, Organization } from "../types";
import { ClosedBadge } from "./ClosedBadge";
import { ManageTab } from "./ManageTab";
import { MembersTab } from "./MembersTab";
import { OrganizationLogo } from "./OrganizationLogo";
import { PrivateBadge } from "./PrivateBadge";
import { ViewerActions } from "./ViewerActions";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const EditOrganizationDialog = dynamic(() => import("./EditOrganizationDialog").then((m) => m.EditOrganizationDialog), { ssr: false });

type Tab = "overview" | "members" | "manage";

export function OrganizationPage({ slug }: { slug: string }) {
    const { organization, setOrganization, members, status, error, reload } = useOrganization(slug);

    if (status === "loading") return <OrganizationSkeleton />;
    if (status === "not-found") {
        return (
            <div className="mx-4 mt-16 max-w-xl surface px-6 py-12 text-center sm:mx-auto">
                <h1 className="font-display text-xl font-bold text-slate-900">Organisation introuvable</h1>
                <p className="mt-2 text-sm text-slate-600">Aucune organisation visible n&apos;a l&apos;identifiant « {slug} ». Elle a peut-être changé d&apos;adresse, ou elle est privée : seuls ses membres et les personnes invitées peuvent la voir.</p>
                <Link href="/organizations" className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">Voir les organisations</Link>
            </div>
        );
    }
    if (status === "error" || !organization) {
        return (
            <div className="mx-4 mt-16 max-w-xl surface px-6 py-12 text-center sm:mx-auto">
                <p role="alert" className="text-sm text-red-700">{error}</p>
                <button type="button" onClick={reload} className="mt-3 text-sm font-semibold text-blue-700 hover:underline">Réessayer</button>
            </div>
        );
    }
    return <OrganizationContent organization={organization} members={members} onSaved={setOrganization} reload={reload} />;
}

function OrganizationContent({ organization, members, onSaved, reload }: {
    organization: Organization;
    members: Membership[];
    onSaved: (o: Organization) => void;
    reload: () => void;
}) {
    const [tab, setTab] = useState<Tab>("overview");
    const [editing, setEditing] = useState(false);
    const kind = ORGANIZATION_KINDS[organization.kind ?? "other"];
    const KindIcon = kind.icon;
    const canManage = organization.viewer.can_manage;

    return (
        <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
            {/* En-tête (style « fournisseur » de la maquette) */}
            <header className="mt-4 surface p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                        <OrganizationLogo name={organization.name} src={organization.logo} size="lg" />
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-display text-xl font-bold text-slate-900">{organization.name}</h1>
                                <span className="font-mono text-xs text-slate-500">@{organization.slug}</span>
                                {organization.visibility === "private" && <PrivateBadge />}
                                {organization.is_closed && <ClosedBadge />}
                            </div>
                            {organization.tagline && <p className="mt-1 text-sm font-medium text-slate-700">{organization.tagline}</p>}
                            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 tabular-nums">
                                <span className="inline-flex items-center gap-1.5"><KindIcon className="size-3.5" aria-hidden="true" />{kind.label}</span>
                                {organization.location && (
                                    <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" aria-hidden="true" />{organization.location}</span>
                                )}
                                <span className="inline-flex items-center gap-1.5">
                                    <Users className="size-3.5" aria-hidden="true" />
                                    <strong className="text-slate-900">{organization.members_count}</strong> membre{organization.members_count > 1 ? "s" : ""}
                                </span>
                                {organization.size_label && (
                                    <span className="inline-flex items-center gap-1.5"><Building className="size-3.5" aria-hidden="true" />{organization.size_label}</span>
                                )}
                                {organization.founded_year && (
                                    <span className="inline-flex items-center gap-1.5"><Calendar className="size-3.5" aria-hidden="true" />Fondée en {organization.founded_year}</span>
                                )}
                                {organization.website && (
                                    <a href={organization.website} target="_blank" rel="noopener noreferrer nofollow"
                                        className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline">
                                        <Globe className="size-3.5" aria-hidden="true" />{prettyWebsite(organization.website)}
                                        <ExternalLink className="size-3" aria-hidden="true" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-start gap-2 sm:justify-end">
                        <ShareButton url={`/organizations/${organization.slug}`} title={organization.name}
                            text={excerpt(organization.tagline || organization.description, 120) || undefined} className="px-4 py-2" />
                        <ViewerActions organization={organization} onChanged={reload} onEdit={() => setEditing(true)} />
                    </div>
                </div>
            </header>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                    <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="w-full space-y-4">
                        <TabsList className="surface w-full p-1.5 group-data-horizontal/tabs:h-12 no-scrollbar max-lg:justify-start max-lg:overflow-x-auto max-lg:*:flex-none max-lg:*:px-3">
                            <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
                            <TabsTrigger value="members">
                                Membres <span className="font-mono text-[11px] text-slate-400 tabular-nums">{members.length}</span>
                            </TabsTrigger>
                            {canManage && <TabsTrigger value="manage">Gestion</TabsTrigger>}
                        </TabsList>

                        <TabsContent value="overview">
                            <section aria-labelledby="about-title" className="surface p-5">
                                <h2 id="about-title" className="font-display text-base font-semibold text-slate-900">À propos</h2>
                                {organization.description ? (
                                    <p className="mt-2.5 text-sm leading-relaxed whitespace-pre-line text-slate-700">{organization.description}</p>
                                ) : canManage && !organization.is_closed ? (
                                    <button type="button" onClick={() => setEditing(true)}
                                        className="mt-3 w-full rounded-lg border border-dashed border-slate-200 px-4 py-4 text-xs text-slate-500 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700">
                                        Décrivez votre organisation : mission, produits, culture technique.
                                    </button>
                                ) : (
                                    <p className="mt-2.5 text-sm text-slate-500">Aucune description pour le moment.</p>
                                )}
                            </section>
                            <OrganizationApis organization={organization} canManage={canManage && !organization.is_closed} />
                        </TabsContent>

                        <TabsContent value="members">
                            <MembersTab organization={organization} members={members} onChanged={reload} />
                        </TabsContent>

                        {canManage && (
                            <TabsContent value="manage">
                                <ManageTab organization={organization} onChanged={reload} />
                            </TabsContent>
                        )}
                    </Tabs>
                </div>

                <aside className="space-y-5 lg:col-span-4">
                    <section aria-labelledby="people-title" className="surface p-5">
                        <div className="flex items-center justify-between">
                            <h2 id="people-title" className="font-display text-sm font-semibold text-slate-900">Personnes</h2>
                            <button type="button" onClick={() => setTab("members")} className="text-xs font-medium text-blue-700 hover:underline">
                                Voir tout
                            </button>
                        </div>
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                            {members.slice(0, 18).map((m) => (
                                <li key={m.id}>
                                    <Hint label={m.user.display_name}>
                                        <Link href={`/profile/${m.user.username}`} aria-label={m.user.display_name}>
                                            <ProfileAvatar name={m.user.display_name} src={m.user.avatar} size="md" className="ring-2 ring-white hover:ring-blue-200" />
                                        </Link>
                                    </Hint>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {organization.technologies.length > 0 && (
                        <section aria-labelledby="stack-title" className="surface p-5">
                            <h2 id="stack-title" className="font-display text-sm font-semibold text-slate-900">Stack technique</h2>
                            <ul className="mt-3 flex flex-wrap gap-2">
                                {organization.technologies.map((t) => (
                                    <li key={t.id} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800">{t.name}</li>
                                ))}
                            </ul>
                        </section>
                    )}

                </aside>
            </div>

            {canManage && (
                <EditOrganizationDialog organization={organization} open={editing} onClose={() => setEditing(false)} onSaved={onSaved} />
            )}
        </div>
    );
}

export function OrganizationSkeleton() {
    return (
        <div className="skeleton-enter mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8" aria-busy="true" role="status" aria-label="Chargement de l'organisation">
            <div className="h-36 skeleton rounded-xl" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-64 skeleton rounded-xl lg:col-span-8" />
                <div className="h-40 skeleton rounded-xl lg:col-span-4" />
            </div>
        </div>
    );
}
