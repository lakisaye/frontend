"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";

import { PostBody } from "@/features/posts/components/PostBody";

import { canAdmin, CATEGORIES, JOIN_MODES } from "../constants";
import { updateCollective } from "../services/collectives-service";
import type { Collective } from "../types";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const CollectiveDrawer = dynamic(() => import("./CollectiveForm").then((m) => m.CollectiveDrawer), { ssr: false });
const CollectiveHistory = dynamic(() => import("./CollectiveHistory").then((m) => m.CollectiveHistory), { ssr: false });
const CollectiveDangerZone = dynamic(() => import("./CollectiveDangerZone").then((m) => m.CollectiveDangerZone), { ssr: false });

/** Onglet « Présentation & administration ». */
export function AboutTab({ collective, onChange }: { collective: Collective; onChange: (c: Collective) => void }) {
    const role = collective.viewer.role ?? null;
    const [editing, setEditing] = useState(false);
    const mode = JOIN_MODES[collective.join_mode ?? "open"];

    return (
        <div className="space-y-5">
            <section className="surface p-5">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-sm font-semibold text-slate-900">Présentation</h3>
                    {canAdmin(role) && !collective.is_archived && (
                        <button type="button" onClick={() => setEditing(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            <Pencil className="size-3.5" aria-hidden="true" /> Modifier le collectif
                        </button>
                    )}
                </div>
                {collective.description
                    ? <PostBody content={collective.description} contentJson={collective.description_json} className="mt-3 text-sm leading-relaxed text-slate-700" />
                    : <p className="mt-3 text-sm text-slate-400">Pas encore de présentation.</p>}
                <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
                    <div><dt className="text-slate-500">Catégorie</dt><dd className="mt-0.5 font-medium text-slate-900">{CATEGORIES[collective.category ?? "other"]}</dd></div>
                    <div><dt className="text-slate-500">Adhésion</dt><dd className={`mt-0.5 font-medium ${mode.tone}`}>{mode.label} · {mode.visibility}</dd></div>
                    <div><dt className="text-slate-500">Créé</dt><dd className="mt-0.5 font-medium text-slate-900">
                        {new Date(collective.created_at).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
                        {collective.created_by && ` par ${collective.created_by.display_name}`}
                    </dd></div>
                </dl>
                {collective.technologies.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                        {collective.technologies.map((t) => (
                            <li key={t.id} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{t.name}</li>
                        ))}
                    </ul>
                )}
            </section>

            {canAdmin(role) && <CollectiveHistory slug={collective.slug} />}
            {role === "creator" && <CollectiveDangerZone collective={collective} onChange={onChange} />}

            <CollectiveDrawer open={editing} collective={collective} onClose={() => setEditing(false)}
                onSubmit={async (data) => { onChange(await updateCollective(collective.slug, data)); setEditing(false); }} />
        </div>
    );
}
