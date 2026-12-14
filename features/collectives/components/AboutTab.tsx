"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { Modal } from "@/components/forms/Modal";
import { getErrorMessage } from "@/lib/api/errors";

import { canAdmin, CATEGORIES, JOIN_MODES } from "../constants";
import { deleteCollective, updateCollective } from "../services/collectives-service";
import type { Collective } from "../types";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const CollectiveForm = dynamic(() => import("./CollectiveForm").then((m) => m.CollectiveForm), { ssr: false });

/** Onglet « Présentation & administration ». */
export function AboutTab({ collective, onChange }: { collective: Collective; onChange: (c: Collective) => void }) {
    const router = useRouter();
    const role = collective.viewer.role ?? null;
    const [editing, setEditing] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mode = JOIN_MODES[collective.join_mode ?? "open"];

    const act = async (fn: () => Promise<void>) => {
        setPending(true);
        setError(null);
        try { await fn(); } catch (err) { setError(getErrorMessage(err)); } finally { setPending(false); }
    };

    return (
        <div className="space-y-5">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-sm font-semibold text-slate-900">Présentation</h3>
                    {canAdmin(role) && (
                        <button type="button" onClick={() => setEditing(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            <Pencil className="size-3.5" aria-hidden="true" /> Modifier le collectif
                        </button>
                    )}
                </div>
                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                    {collective.description || <span className="text-slate-400">Pas encore de présentation.</span>}
                </p>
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

            {role === "creator" && (
                <section aria-label="Zone du créateur" className="rounded-xl border border-red-200 bg-white p-5">
                    <h3 className="font-display text-sm font-semibold text-slate-900">Zone du créateur</h3>
                    <p className="mt-1 text-xs text-slate-500">
                        Archiver met le collectif en lecture seule (plus de discussion ni d&apos;adhésion). La suppression efface tout le contenu.
                    </p>
                    {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" disabled={pending}
                            onClick={() => void act(async () => onChange(await updateCollective(collective.slug, { is_archived: !collective.is_archived })))}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                            {collective.is_archived ? <ArchiveRestore className="size-3.5" /> : <Archive className="size-3.5" />}
                            {collective.is_archived ? "Réactiver le collectif" : "Archiver le collectif"}
                        </button>
                        <ConfirmButton pending={pending} confirmLabel="Confirmer : supprimer définitivement"
                            onConfirm={() => void act(async () => { await deleteCollective(collective.slug); router.replace("/community"); })}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">
                            <Trash2 className="size-3.5" /> Supprimer le collectif
                        </ConfirmButton>
                    </div>
                </section>
            )}

            <Modal open={editing} title="Modifier le collectif" onClose={() => setEditing(false)} size="lg">
                {editing && (
                    <CollectiveForm collective={collective} submitLabel="Enregistrer" onCancel={() => setEditing(false)}
                        onSubmit={async (data) => { onChange(await updateCollective(collective.slug, data)); setEditing(false); }} />
                )}
            </Modal>
        </div>
    );
}
