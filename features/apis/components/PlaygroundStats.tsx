"use client";

import { Activity } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Card, CardHeader } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/skeletons";

import { METHOD_BADGE } from "../constants";
import { playgroundStatsQuery } from "../queries";
import type { HttpMethod } from "../types";

const rate = (value: number | null | undefined) => (value === null || value === undefined ? "—" : `${String(value).replace(".", ",")} %`);
const ms = (value: number | null | undefined) => (value === null || value === undefined ? "—" : `${value} ms`);

/** Usage anonyme de l'API dans le Playground (gestionnaires seulement). */
export function PlaygroundStats({ slug }: { slug: string }) {
    const [days, setDays] = useState<7 | 30>(7);
    const query = useQuery(playgroundStatsQuery(slug, days));
    const stats = query.data;
    const max = Math.max(1, ...(stats?.endpoints.map((e) => e.calls) ?? [1]));
    return (
        <Card className="p-5">
            <CardHeader
                title={<span className="inline-flex items-center gap-2"><Activity className="size-4 text-blue-700" aria-hidden="true" />Usage dans le Playground</span>}
                description="Chiffres anonymes : aucun membre n'est identifié. Visible des gestionnaires seulement."
                action={
                    <div role="radiogroup" aria-label="Période" className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px]">
                        {([7, 30] as const).map((d) => (
                            <button key={d} type="button" role="radio" aria-checked={days === d} onClick={() => setDays(d)}
                                className={`rounded-md px-2.5 py-1 font-medium ${days === d ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}>
                                {d} jours
                            </button>
                        ))}
                    </div>
                } />
            {!stats ? (
                <Skeleton className="mt-4 h-32 rounded-lg" />
            ) : (
                <div className={`mt-4 space-y-4 transition-opacity ${query.isPlaceholderData ? "opacity-60" : ""}`}>
                    <dl className="grid grid-cols-3 gap-3">
                        {[["Appels", String(stats.calls)], ["Succès", rate(stats.success_rate)], ["Durée médiane", ms(stats.median_ms)]].map(([label, value]) => (
                            <div key={label} className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
                                <dt className="text-[11px] text-slate-500">{label}</dt>
                                <dd className="mt-0.5 font-display text-lg font-bold text-slate-900 tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {stats.calls === 0 ? (
                        <p className="text-xs text-slate-500">Aucun appel sur cette période.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <caption className="sr-only">Appels par endpoint</caption>
                                <thead className="text-[11px] uppercase tracking-wider text-slate-500">
                                    <tr><th className="py-1.5 pr-3">Endpoint</th><th className="pr-3">Appels</th><th className="pr-3 text-right">Succès</th><th className="text-right">Médiane</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 tabular-nums">
                                    {stats.endpoints.filter((e) => e.calls > 0).map((e) => (
                                        <tr key={e.id}>
                                            <td className="py-2 pr-3">
                                                <span className="flex min-w-0 items-center gap-2">
                                                    <span className={`w-14 shrink-0 rounded border px-1 text-center font-mono text-[10px] font-bold ${METHOD_BADGE[e.method as HttpMethod]}`}>{e.method}</span>
                                                    <code className="truncate font-mono text-slate-800">{e.path}</code>
                                                </span>
                                            </td>
                                            <td className="w-40 pr-3">
                                                <span className="flex items-center gap-2">
                                                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                                                        <span className="block h-full rounded-full bg-blue-600" style={{ width: `${(e.calls / max) * 100}%` }} />
                                                    </span>
                                                    <span className="w-8 text-right font-semibold text-slate-800">{e.calls}</span>
                                                </span>
                                            </td>
                                            <td className="pr-3 text-right text-slate-600">{rate(e.success_rate)}</td>
                                            <td className="text-right text-slate-600">{ms(e.median_ms)}</td>
                                        </tr>
                                    ))}
                                    {stats.undocumented.calls > 0 && (
                                        <tr>
                                            <td className="py-2 pr-3 italic text-slate-500">Chemins non documentés</td>
                                            <td className="pr-3 text-right font-semibold text-slate-800">{stats.undocumented.calls}</td>
                                            <td className="pr-3 text-right text-slate-600">{rate(stats.undocumented.success_rate)}</td>
                                            <td className="text-right text-slate-600">{ms(stats.undocumented.median_ms)}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </Card>
    );
}
