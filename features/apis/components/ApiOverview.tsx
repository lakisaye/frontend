"use client";

import { ArrowRight, CheckCircle2, ExternalLink, FolderGit2, Lightbulb, Rocket } from "lucide-react";
import Link from "next/link";

import { CodeSnippet } from "@/components/shared/CodeSnippet";

import type { Api } from "../types";

const card = "surface p-5";

/** Onglet « Aperçu » : description, fonctionnalités, démarrage rapide, projets qui l'utilisent. */
export function CommunityPreview({ api, openTab }: { api: Api; openTab: (tab: "docs" | "reviews" | "discussions") => void }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
                <section className={card} aria-labelledby="about-heading">
                    <h2 id="about-heading" className="font-display text-base font-bold text-slate-900">À propos</h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{api.description}</p>
                    {api.features.length > 0 && (
                        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Fonctionnalités">
                            {api.features.map((f) => (
                                <li key={f} className="flex gap-2 text-sm text-slate-700">
                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />{f}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {api.getting_started && (
                    <section className={card} aria-labelledby="start-heading">
                        <h2 id="start-heading" className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                            <Rocket className="size-4 text-blue-700" aria-hidden="true" /> Démarrage rapide
                        </h2>
                        <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{api.getting_started}</p>
                        {api.endpoints[0] && (
                            <div className="mt-4">
                                <CodeSnippet title={`${api.endpoints[0].method ?? "GET"} ${api.endpoints[0].path}`} language="bash"
                                    code={`curl "${api.base_url.replace(/\/+$/, "")}${api.endpoints[0].path}" \\\n  -H "Authorization: Bearer <VOTRE_CLE>"`} />
                            </div>
                        )}
                        <button type="button" onClick={() => openTab("docs")} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
                            Toute la documentation <ArrowRight className="size-3.5" aria-hidden="true" />
                        </button>
                    </section>
                )}

                {api.use_cases.length > 0 && (
                    <section className={card} aria-labelledby="cases-heading">
                        <h2 id="cases-heading" className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                            <Lightbulb className="size-4 text-amber-500" aria-hidden="true" /> Cas d&apos;usage
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-slate-700">{api.use_cases.map((u) => <li key={u}>• {u}</li>)}</ul>
                    </section>
                )}
            </div>

            <aside className="space-y-4 lg:col-span-4">
                <section className={card} aria-labelledby="facts-heading">
                    <h2 id="facts-heading" className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Fiche technique</h2>
                    <dl className="mt-3 space-y-2 text-sm">
                        {[
                            ["Protocole", api.protocol_label], ["Authentification", api.auth_label], ["Format", api.data_format_label],
                            ["Version", api.version], ["Tarification", api.pricing_label],
                        ].map(([k, v]) => (
                            <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="font-medium text-slate-900">{v}</dd></div>
                        ))}
                    </dl>
                    {api.technologies.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                            {api.technologies.map((t) => (
                                <li key={t.id}><Link href={`/technologies/${t.slug}`} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700">{t.name}</Link></li>
                            ))}
                        </ul>
                    )}
                    <div className="mt-4 space-y-1.5 text-xs">
                        {api.website && <a href={api.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"><ExternalLink className="size-3.5" aria-hidden="true" /> Site du fournisseur</a>}
                        {api.terms && <p className="text-slate-500">{api.terms}</p>}
                    </div>
                </section>

                <section className={card} aria-labelledby="used-heading">
                    <h2 id="used-heading" className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <FolderGit2 className="size-3.5" aria-hidden="true" /> Utilisée par
                    </h2>
                    {api.used_by.length === 0 ? (
                        <p className="mt-2 text-xs text-slate-500">Aucun projet ne l&apos;a encore associée. Associez-la depuis l&apos;onglet « API associées » de votre projet.</p>
                    ) : (
                        <ul className="mt-3 space-y-2">
                            {api.used_by.map((p) => (
                                <li key={p.slug} className="flex items-center justify-between gap-2 text-sm">
                                    <Link href={`/projects/${p.slug}`} className="truncate font-medium text-slate-900 hover:text-blue-700">{p.name}</Link>
                                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{p.relation_label}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm">
                    <p className="font-semibold text-blue-900">Vous l&apos;avez intégrée ?</p>
                    <p className="mt-1 text-xs text-blue-900/80">Partagez votre retour : il aide les autres développeurs à choisir.</p>
                    <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => openTab("reviews")} className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">Donner mon avis</button>
                        <button type="button" onClick={() => openTab("discussions")} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100">Poser une question</button>
                    </div>
                </section>
            </aside>
        </div>
    );
}
