"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";

import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies/components/TechnologyPicker";
import { getErrorMessage } from "@/lib/api/errors";

import { SKILL_LEVELS } from "../../constants";
import { replaceSkills } from "../../services/profiles-service";
import type { ProfileSkill, SkillLevel } from "../../types";
import { ErrorBanner, FormActions } from "@/components/forms/fields";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { Drawer } from "@/components/forms/Drawer";
import { SortableList } from "./SortableList";

const MAX_SKILLS = 30;

interface DraftSkill {
    id: string; // = id de la technologie
    technology: SelectedTechnology;
    level: SkillLevel;
}

export function SkillsDialog({ skills, open, onClose, onSaved }: {
    skills: ProfileSkill[];
    open: boolean;
    onClose: () => void;
    onSaved: (skills: ProfileSkill[]) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} icon={Sparkles} title="Compétences"
            description="Choisissez dans le catalogue, indiquez votre niveau et glissez pour ordonner." size="lg">
            {/* Remonté à chaque ouverture : le brouillon repart des données enregistrées. */}
            {open && <SkillsForm skills={skills} onClose={onClose} onSaved={onSaved} />}
        </Drawer>
    );
}

function SkillsForm({ skills, onClose, onSaved }: {
    skills: ProfileSkill[];
    onClose: () => void;
    onSaved: (skills: ProfileSkill[]) => void;
}) {
    const [draft, setDraft] = useState<DraftSkill[]>(() =>
        skills.map((s) => ({ id: s.technology.id, technology: s.technology, level: s.level ?? "intermediate" })),
    );
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePick = (selected: SelectedTechnology[]) => {
        setDraft((current) => {
            const kept = current.filter((d) => selected.some((t) => t.id === d.id));
            const added = selected
                .filter((t) => !current.some((d) => d.id === t.id))
                .map((t) => ({ id: t.id, technology: t, level: "intermediate" as SkillLevel }));
            return [...kept, ...added];
        });
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setError(null);
        try {
            onSaved(await replaceSkills(draft.map((d) => ({ technology: d.id, level: d.level }))));
            onClose();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && <ErrorBanner>{error}</ErrorBanner>}
            <TechnologyPicker label="Ajouter des technologies" value={draft.map((d) => d.technology)}
                onChange={handlePick} max={MAX_SKILLS} />

            {draft.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                    Aucune compétence pour l&apos;instant.
                </p>
            ) : (
                <SortableList items={draft} enabled onReorder={setDraft} className="divide-y divide-slate-100 rounded-lg border border-slate-200"
                    renderItem={(skill, handle) => (
                        <div className="flex items-center gap-2 px-2 py-2">
                            {handle}
                            <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{skill.technology.name}</span>
                            <OptionSelect aria-label={`Niveau en ${skill.technology.name}`} value={skill.level}
                                onValueChange={(v) => setDraft((d) => d.map((x) => x.id === skill.id ? { ...x, level: v as SkillLevel } : x))}
                                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs">
                                {SKILL_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                            </OptionSelect>
                            <button type="button" aria-label={`Retirer ${skill.technology.name}`}
                                onClick={() => setDraft((d) => d.filter((x) => x.id !== skill.id))}
                                className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
                                <X className="size-4" />
                            </button>
                        </div>
                    )} />
            )}
            <p className="text-xs text-slate-500">{draft.length} / {MAX_SKILLS}</p>
            <FormActions pending={pending} onCancel={onClose} />
        </form>
    );
}
