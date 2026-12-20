"use client";

import { useState } from "react";
import { Code2, FolderGit2, Globe, Lock, MonitorPlay } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { Drawer } from "@/components/forms/Drawer";
import { ErrorBanner, FormActions } from "@/components/forms/fields";
import { OptionSelect } from "@/components/shared/OptionSelect";
import {
    Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { SECTORS, type Sector } from "@/lib/sectors";
import { cn } from "@/lib/utils";

import { COVER_THEMES, MAX_TECHNOLOGIES, PROJECT_STATUSES } from "../constants";
import { createProject, deleteProject, updateProject } from "../services/projects-service";
import type { CoverTone, Project, ProjectStatus, ProjectVisibility } from "../types";

const DESCRIPTION_MAX = 3000;

/**
 * Tiroir « Présenter une réalisation technique » (création) ou « Modifier le projet » (équipe),
 * sur le `Sheet` de shadcn (en-tête et pied natifs, côté gauche) et ses champs `Field`.
 */
export function ProjectDrawer({ open, project, onClose, onDone, onDeleted }: {
    open: boolean;
    project?: Project;
    onClose: () => void;
    onDone: (project: Project) => void;
    onDeleted?: () => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} side="left" size="lg" icon={FolderGit2}
            title={project ? "Modifier le projet" : "Présenter une réalisation technique"}
            description={project ? undefined : "Ajoutez votre projet, puis publiez ses évolutions, ses problèmes rencontrés et ses liens de test."}>
            {open && <ProjectForm project={project} onCancel={onClose} onDone={onDone} onDeleted={onDeleted} />}
        </Drawer>
    );
}

export function ProjectForm({ project, onDone, onCancel, onDeleted }: {
    project?: Project;
    onDone: (project: Project) => void;
    onCancel: () => void;
    onDeleted?: () => void;
}) {
    const [name, setName] = useState(project?.name ?? "");
    const [sector, setSector] = useState<Sector | "">(project?.sector ?? "");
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
        const missing: Record<string, string> = {};
        if (name.trim().length < 3) missing.name = "Donnez un nom d'au moins 3 caractères.";
        if (!sector) missing.sector = "Choisissez le secteur d'activité du projet.";
        if (description.trim().length < 20) missing.description = "Présentez le projet en 20 caractères au moins.";
        if (Object.keys(missing).length) return setErrors(missing);
        setPending(true);
        setErrors({});
        const data = {
            name: name.trim(), sector: sector as Sector, status, description: description.trim(),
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

    const invalid = (key: string) => (errors[key] ? true : undefined);
    const error = (key: string) => errors[key] && <FieldError>{errors[key]}</FieldError>;

    return (
        <form onSubmit={(e) => void submit(e)} noValidate>
            {errors.detail && <div className="mb-5"><ErrorBanner>{errors.detail}</ErrorBanner></div>}

            <FieldGroup className="gap-7">
                {/* 1. L'essentiel */}
                <FieldSet>
                    <FieldLegend>Le projet</FieldLegend>
                    <FieldGroup className="gap-4">
                        <Field data-invalid={invalid("name")}>
                            <FieldLabel htmlFor="proj-name">Nom du projet</FieldLabel>
                            <Input id="proj-name" required minLength={3} maxLength={80} value={name} autoFocus
                                aria-invalid={invalid("name")} onChange={(e) => setName(e.target.value)} placeholder="Ex : Biloko Pay Mobile" />
                            {error("name")}
                        </Field>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field data-invalid={invalid("sector")}>
                                <FieldLabel htmlFor="proj-sector">Secteur d&apos;activité</FieldLabel>
                                <OptionSelect id="proj-sector" value={sector} placeholder="Choisir un secteur"
                                    aria-invalid={invalid("sector")}
                                    onValueChange={(v) => { setSector(v as Sector); setErrors((all) => { const next = { ...all }; delete next.sector; return next; }); }}
                                    options={SECTORS} className="h-9 w-full" />
                                {error("sector")}
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="proj-status">Statut</FieldLabel>
                                <OptionSelect id="proj-status" value={status} onValueChange={(v) => setStatus(v as ProjectStatus)}
                                    options={PROJECT_STATUSES.map((s) => ({ value: s.id, label: s.label }))} className="h-9 w-full" />
                            </Field>
                        </div>
                        <Field data-invalid={invalid("description")}>
                            <FieldLabel htmlFor="proj-desc">Présentation &amp; objectif</FieldLabel>
                            <Textarea id="proj-desc" rows={5} required minLength={20} maxLength={DESCRIPTION_MAX} value={description}
                                aria-invalid={invalid("description")} onChange={(e) => setDescription(e.target.value)}
                                placeholder="Problème résolu, architecture et fonctionnalités clés…" className="min-h-28" />
                            {errors.description ? error("description") : (
                                <FieldDescription className="flex justify-between">
                                    <span>20 caractères au minimum.</span>
                                    <span className="tabular-nums">{description.length.toLocaleString("fr")} / {DESCRIPTION_MAX.toLocaleString("fr")}</span>
                                </FieldDescription>
                            )}
                        </Field>
                    </FieldGroup>
                </FieldSet>

                <FieldSeparator />

                {/* 2. Technique */}
                <FieldSet>
                    <FieldLegend>Technologies</FieldLegend>
                    <TechnologyPicker value={technologies} onChange={setTechnologies} max={MAX_TECHNOLOGIES}
                        label="Technologies utilisées" error={errors.technologies} />
                </FieldSet>

                <FieldSeparator />

                {/* 3. Liens */}
                <FieldSet>
                    <FieldLegend>Liens</FieldLegend>
                    <FieldDescription>Facultatifs : le code source et une version à tester.</FieldDescription>
                    <FieldGroup className="gap-4">
                        <Field data-invalid={invalid("github_url")}>
                            <FieldLabel htmlFor="proj-git">Lien du code</FieldLabel>
                            <InputGroup>
                                <InputGroupAddon><Code2 aria-hidden="true" /></InputGroupAddon>
                                <InputGroupInput id="proj-git" type="url" value={github} aria-invalid={invalid("github_url")}
                                    onChange={(e) => setGithub(e.target.value)} placeholder="https://github.com/…" />
                            </InputGroup>
                            {error("github_url")}
                        </Field>
                        <Field data-invalid={invalid("demo_url")}>
                            <FieldLabel htmlFor="proj-demo">Lien de démonstration</FieldLabel>
                            <InputGroup>
                                <InputGroupAddon><MonitorPlay aria-hidden="true" /></InputGroupAddon>
                                <InputGroupInput id="proj-demo" type="url" value={demo} aria-invalid={invalid("demo_url")}
                                    onChange={(e) => setDemo(e.target.value)} placeholder="https://demo.monprojet.dev" />
                            </InputGroup>
                            {error("demo_url")}
                        </Field>
                    </FieldGroup>
                </FieldSet>

                <FieldSeparator />

                {/* 4. Affichage */}
                <FieldSet>
                    <FieldLegend>Affichage</FieldLegend>
                    <FieldGroup className="gap-5">
                        <Field>
                            <FieldLabel id="proj-tone-label">Couleur de bannière</FieldLabel>
                            <div role="group" aria-labelledby="proj-tone-label" className="flex flex-wrap gap-2">
                                {(Object.keys(COVER_THEMES) as CoverTone[]).map((id) => (
                                    <button key={id} type="button" aria-pressed={tone === id} onClick={() => setTone(id)}
                                        className={cn("inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors",
                                            tone === id ? "border-blue-600 bg-blue-50 font-semibold text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50")}>
                                        <span className={`size-3 rounded-full ${COVER_THEMES[id].swatch}`} aria-hidden="true" /> {COVER_THEMES[id].label}
                                    </button>
                                ))}
                            </div>
                        </Field>
                        {canChangeVisibility && (
                            <Field orientation="horizontal" className="rounded-lg border border-slate-200 p-3">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                                    {visibility === "private" ? <Lock className="size-4" aria-hidden="true" /> : <Globe className="size-4" aria-hidden="true" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <FieldLabel htmlFor="proj-private">Projet privé</FieldLabel>
                                    <FieldDescription>
                                        {visibility === "private" ? "Visible de l'équipe seulement, journal compris."
                                            : "Fiche et journal visibles de tous, journal publié dans le fil."}
                                    </FieldDescription>
                                </div>
                                <Switch id="proj-private" checked={visibility === "private"}
                                    onCheckedChange={(checked) => setVisibility(checked ? "private" : "public")} />
                            </Field>
                        )}
                    </FieldGroup>
                </FieldSet>
            </FieldGroup>

            <FormActions pending={pending} onCancel={onCancel} submitLabel={project ? "Enregistrer" : "Publier le projet"}
                extra={project?.is_owner && (
                    <ConfirmButton onConfirm={() => void remove()} pending={pending} confirmLabel="Confirmer la suppression"
                        className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">
                        Supprimer le projet
                    </ConfirmButton>
                )} />
        </form>
    );
}
