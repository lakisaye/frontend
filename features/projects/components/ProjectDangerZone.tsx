"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input } from "@/components/forms/fields";
import { getErrorMessage } from "@/lib/api/errors";

import { deleteProject, setProjectArchived } from "../services/projects-service";
import type { Project } from "../types";

/** Archiver, rouvrir ou supprimer (auteur uniquement). */
export function ProjectDangerZone({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [typed, setTyped] = useState("");
    const { slug, name, is_archived, can_delete } = project;

    const run = async (action: () => Promise<unknown>, done: () => void) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            done();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="project-danger" className="rounded-xl border border-red-200 bg-white p-5 shadow-card">
            <h2 id="project-danger" className="font-display text-sm font-semibold text-red-700">Zone sensible</h2>
            {error && <div className="mt-3"><ErrorBanner>{error}</ErrorBanner></div>}
            <p className="mt-2 text-xs text-slate-600">
                {is_archived
                    ? "Rouvrir le projet le remet dans le catalogue et permet de le faire évoluer."
                    : "Archiver le projet : il quitte le catalogue et n'évolue plus. Rien n'est effacé, et vous pourrez le rouvrir."}
            </p>
            <ConfirmButton pending={busy} confirmLabel={is_archived ? "Confirmer la réouverture" : "Confirmer l'archivage"}
                armedClassName={is_archived ? "bg-blue-700 text-white hover:bg-blue-800" : ""}
                onConfirm={() => void run(() => setProjectArchived(slug, !is_archived), onChanged)}
                className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                {is_archived ? "Rouvrir le projet" : "Archiver le projet"}
            </ConfirmButton>
            <div className="mt-4 border-t border-slate-100 pt-4">
                {can_delete ? (
                    <form className="space-y-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (typed.trim() === name) void run(() => deleteProject(slug), () => router.replace("/projects"));
                        }}>
                        <p className="text-xs text-slate-600">
                            Supprimer le projet efface sa fiche, son journal, ses liens et ses aperçus. Action définitive.
                        </p>
                        <Input id="delete-project" label={`Tapez « ${name} » pour confirmer`} autoComplete="off" value={typed}
                            onChange={(event) => setTyped(event.target.value)} />
                        <button type="submit" disabled={busy || typed.trim() !== name}
                            className="h-9 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                            Supprimer définitivement
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-slate-500">
                        D&apos;autres membres ont participé à ce projet : il ne peut plus être supprimé, pour que leur travail reste.
                    </p>
                )}
            </div>
        </section>
    );
}
