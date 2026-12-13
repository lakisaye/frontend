"use client";

import { ArrowRight, Code2, Plus, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { isAbortError } from "@/lib/api/query";

import { apiHref, formatRating } from "../constants";
import { listApis } from "../services/apis-service";
import type { ApiSummary } from "../types";
import { ApiMonogram } from "./shared";

/** Section « API publiées » de la page d'une organisation. */
export function OrganizationApis({ organization, canManage }: { organization: { slug: string; name: string }; canManage: boolean }) {
    const [apis, setApis] = useState<ApiSummary[] | null>(null);
    const [count, setCount] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        listApis({ organization: organization.slug, sort: "popular" }, controller.signal)
            .then((d) => { setApis(d.results.slice(0, 4)); setCount(d.count); })
            .catch((err) => { if (!isAbortError(err)) setApis([]); });
        return () => controller.abort();
    }, [organization.slug]);

    if (apis === null || (apis.length === 0 && !canManage)) return null;
    return (
        <section aria-labelledby="org-apis-title" className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <h2 id="org-apis-title" className="flex items-center gap-2 font-display text-base font-semibold text-slate-900">
                    <Code2 className="size-4 text-blue-700" aria-hidden="true" /> API publiées
                    <span className="font-mono text-[11px] font-normal text-slate-400 tabular-nums">{count}</span>
                </h2>
                {count > apis.length && (
                    <Link href={`/explore?organization=${organization.slug}`} className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
                        Tout voir <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                )}
            </div>
            {apis.length === 0 ? (
                <Link href="/explore/publish"
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-200 px-4 py-4 text-xs text-slate-500 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700">
                    <Plus className="size-3.5" aria-hidden="true" /> Publiez une API au nom de {organization.name}
                </Link>
            ) : (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {apis.map((api) => (
                        <li key={api.id}>
                            <Link href={apiHref(api.slug)} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3 transition-colors hover:border-slate-300 hover:bg-slate-50">
                                <ApiMonogram name={api.name} tone={api.tone} size="sm" />
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-slate-900">{api.name}</span>
                                    <span className="block truncate text-xs text-slate-500">{api.tagline}</span>
                                    <span className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                                        <span className="font-mono">{api.protocol_label}</span>·
                                        <span className="inline-flex items-center gap-0.5"><Star className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />{formatRating(api.rating)}</span>
                                        {api.visibility === "private" && <span className="text-amber-700">· Privée</span>}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
