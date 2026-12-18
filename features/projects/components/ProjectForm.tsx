"use client";

import { useState } from "react";
import { Globe, Lock } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { COVER_THEMES, MAX_TECHNOLOGIES, PROJECT_CATEGORIES, PROJECT_STATUSES } from "../constants";
import { createProject, deleteProject, updateProject } from "../services/projects-service";
import type { CoverTone, Project, ProjectCategory, ProjectStatus, ProjectVisibility } from "../types";

const field = "mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none";
const label = "block text-xs font-semibold text-slate-700";

/** « Présenter une réalisation technique » (création) ou modification de la fiche (équipe). */
export function ProjectForm({ project, onDone, onCancel, onDeleted }: {
    project?: Project;
    onDone: (project: Project) => void;
    onCancel: () => void;
    onDeleted?: () => void;
}) {
    const [name, setName] = useState(project?.name ?? "");
    const [category, setCategory] = useState<ProjectCategory>(project?.category ?? "payment");
    const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "in_progress");
    const [visibility, setVisibility] = useState<ProjectVisibility>(project?.visibility ?? "public");
    const [description, setDescription] = useState(project?.description ?? "");
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(project?.technologies ?? []);
    const [github, setGithub] = useState(project?.github_url ?? "");
    const [demo, setDemo] = useState(project?.demo_url ?? "");
    const [tone, setTone] = useState<CoverTone>(project?.cover_tone ?? "blue");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const canChangeVisibility = !project || project.is_owner;

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setErrors({});
        const data = {
            name: name.trim(), category, status, description: description.trim(),
            technologies: technologies.map((t) => t.id), github_url: github.trim(), demo_url: demo.trim(), cover_tone: tone,
            ...(canChangeVisibility ? { visibility } : {}),
        };
        try {
            const saved = project ? await updateProject(project.slug, data) : await createProject(data);
            onDone(saved);
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };

    const remove = async () => {
        if (!project) return;
        setPending(true);
        try {
            await deleteProject(project.slug);
            onDeleted?.();
        } catch (err) {
            setErrors({ detail: getErrorMessage(err) });
            setPending(false);
        }
    };

    const error = (key: string) => errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>;

    return (
        <form onSubmit={(e) => void submit(e)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="proj-name" className={label}>Nom du projet</label>
                    <input id="proj-name" type="text" required minLength={3} maxLength={80} value={name}
                        onChange={(e) => setName(e.target.value)} placeholder="Ex : Biloko Pay Mobile" className={field} />
                    {error("name")}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label htmlFor="proj-cat" className={label}>Catégorie</label>
                        <OptionSelect id="proj-cat" value={category} onValueChange={(v) => setCategory(v as ProjectCategory)} className={`${field} text-xs`}>
                            {PROJECT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                        </OptionSelect>
                    </div>
                    <div>
                        <label htmlFor="proj-status" className={label}>Statut</label>
                        <OptionSelect id="proj-status" value={status} onValueChange={(v) => setStatus(v as ProjectStatus)} className={`${field} text-xs`}>
                            {PROJECT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </OptionSelect>
                    </div>
                </div>
            </div>

            <div>
                <label htmlFor="proj-desc" className={label}>Présentation &amp; objectif du projet</label>
                <textarea id="proj-desc" rows={3} required minLength={20} maxLength={3000} value={description}
                    onChange={(e) => setDescription(e.target.value)} placeholder="Problème résolu, architecture et fonctionnalités clés…"
                    className={`${field} p-3`} />
                {error("description")}
            </div>

            <TechnologyPicker value={technologies} onChange={setTechnologies} max={MAX_TECHNOLOGIES}
                label="Technologies utilisées" error={errors.technologies} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="proj-git" className={label}>Lien du code (GitHub…)</label>
                    <input id="proj-git" type="url" value={github} onChange={(e) => setGithub(e.target.value)}
                        placeholder="https://github.com/…" className={`${field} text-xs`} />
                    {error("github_url")}
                </div>
                <div>
                    <label htmlFor="proj-demo" className={label}>Lien de démonstration / test</label>
                    <input id="proj-demo" type="url" value={demo} onChange={(e) => setDemo(e.target.value)}
                        placeholder="https://demo.monprojet.dev" className={`${field} text-xs`} />
                    {error("demo_url")}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {canChangeVisibility && (
                    <fieldset>
                        <legend className={label}>Visibilité</legend>
                        <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
                            {([["public", "Public", Globe], ["private", "Privé (équipe)", Lock]] as const).map(([id, text, Icon]) => (
                                <button key={id} type="button" aria-pressed={visibility === id} onClick={() => setVisibility(id)}
                                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 ${visibility === id ? "border-blue-600 bg-blue-50 font-semibold text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                                    <Icon className="size-3.5" aria-hidden="true" /> {text}
                                </button>
                            ))}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                            {visibility === "public" ? "Fiche et journal visibles de tous, journal publié dans le fil." : "Visible de l'équipe seulement, journal compris."}
                        </p>
                    </fieldset>
                )}
                <fieldset>
                    <legend className={label}>Couleur de bannière</legend>
                    <div className="mt-1.5 flex items-center gap-2 text-xs">
                        {(Object.keys(COVER_THEMES) as CoverTone[]).map((id) => (
                            <button key={id} type="button" aria-pressed={tone === id} onClick={() => setTone(id)}
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 ${tone === id ? "border-blue-600 bg-blue-50 font-semibold text-blue-700" : "border-slate-200 text-slate-600"}`}>
                                <span className={`size-3 rounded-full ${COVER_THEMES[id].swatch}`} aria-hidden="true" /> {COVER_THEMES[id].label}
                            </button>
                        ))}
                    </div>
                </fieldset>
            </div>

            {errors.detail && <p role="alert" className="text-xs text-red-600">{errors.detail}</p>}

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div>
                    {project?.is_owner && (
                        <ConfirmButton onConfirm={() => void remove()} pending={pending} confirmLabel="Confirmer la suppression"
                            className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">
                            Supprimer le projet
                        </ConfirmButton>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        Annuler
                    </button>
                    <button type="submit" disabled={pending}
                        className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                        {project ? "Enregistrer" : "Publier le projet"}
                    </button>
                </div>
            </div>
        </form>
    );
}
