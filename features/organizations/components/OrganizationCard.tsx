"use client";

import Link from "next/link";
import { MapPin, Users } from "lucide-react";

import { usePrefetchOnIntent } from "@/lib/api/use-prefetch";

import { ORGANIZATION_KINDS } from "../constants";
import { organizationQuery } from "../queries";
import type { OrganizationSummary } from "../types";
import { OrganizationLogo } from "./OrganizationLogo";
import { PrivateBadge } from "./PrivateBadge";

export function OrganizationCard({ organization }: { organization: OrganizationSummary }) {
    const prefetch = usePrefetchOnIntent(organizationQuery(organization.slug));
    const kind = ORGANIZATION_KINDS[organization.kind ?? "other"];
    const KindIcon = kind.icon;
    return (
        <article {...prefetch} className="relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm">
            <div>
                <div className="flex min-w-0 items-start gap-3">
                    <OrganizationLogo name={organization.name} src={organization.logo} size="md" />
                    <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-bold text-slate-900">
                            <Link href={`/organizations/${organization.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                                {organization.name}
                            </Link>
                        </h2>
                        <p className="flex items-center gap-2 font-mono text-xs text-slate-500">
                            <span className="truncate">@{organization.slug}</span>
                            {organization.visibility === "private" && <PrivateBadge />}
                        </p>
                    </div>
                </div>
                <p className="mt-3 line-clamp-2 min-h-8 text-xs leading-relaxed text-slate-600">
                    {organization.tagline || <span className="text-slate-400">Aucune accroche pour le moment.</span>}
                </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3.5 text-xs text-slate-500 tabular-nums">
                <span className="inline-flex items-center gap-1"><KindIcon className="size-3.5" aria-hidden="true" />{kind.label}</span>
                <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5" aria-hidden="true" />
                    <strong className="text-slate-900">{organization.members_count}</strong> membre{organization.members_count > 1 ? "s" : ""}
                </span>
                {organization.location && (
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden="true" />{organization.location}</span>
                )}
            </div>
        </article>
    );
}
