"use client";

import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { Globe, Lock, ShieldCheck, UsersRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Drawer } from "@/components/forms/Drawer";
import { applyServerErrors, ErrorBanner, FormActions, Input, Select } from "@/components/forms/fields";
import { FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { PostEditor, postDocument, type PostEditorChange } from "@/features/posts/components/PostEditor";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

import { CATEGORIES, COVER_TONES, JOIN_MODES } from "../constants";
import { changesOf } from "../history";
import type { Collective, CollectiveCategory, CollectiveInput, CoverTone, JoinMode } from "../types";

const DESCRIPTION_MAX = 3000;
const RULES_MAX = 2000;

const schema = z.object({
    name: z.string().trim().min(3, "3 caractères minimum").max(80, "80 caractères maximum"),
    tagline: z.string().trim().max(160, "160 caractères maximum"),
    category: z.enum(Object.keys(CATEGORIES) as [CollectiveCategory, ...CollectiveCategory[]]),
    join_mode: z.enum(["open", "approval", "invite"]),
    cover_tone: z.enum(Object.keys(COVER_TONES) as [CoverTone, ...CoverTone[]]),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "tagline", "category", "join_mode", "cover_tone"] as const;
const JOIN_ICONS: Record<JoinMode, typeof Globe> = { open: Globe, approval: ShieldCheck, invite: Lock };

/** Un champ riche (présentation, règles) : document de l'éditeur et longueur du texte. */
interface RichValue { json: JSONContent | null; length: number }

/** Le document enregistré (ou celui de l'ancien texte brut) ; rien pour un champ vide. */
const storedDocument = (json: unknown, text: string) => (json || text ? postDocument({ content: text, content_json: json }) : undefined);

/**
 * Tiroir « Créer un collectif » ou « Modifier le collectif » : `Sheet` de shadcn (côté gauche,
 * en-tête et pied natifs), présentation et règles en texte riche (editorcn).
 */
export function CollectiveDrawer({ open, collective, onClose, onSubmit }: {
    open: boolean;
    collective?: Collective;
    onClose: () => void;
    onSubmit: (data: CollectiveInput) => Promise<void>;
}) {
    return (
        <Drawer open={open} onClose={onClose} side="left" size="lg" icon={UsersRound}
            title={collective ? "Modifier le collectif" : "Créer un collectif"}
            description={collective ? undefined : "Vous en serez le créateur et pourrez inviter d'autres membres."}>
            {open && (
                <CollectiveForm collective={collective} onCancel={onClose} onSubmit={onSubmit}
                    submitLabel={collective ? "Enregistrer" : "Créer le collectif"} />
            )}
        </Drawer>
    );
}

export function CollectiveForm({ collective, onSubmit, onCancel, submitLabel }: {
    collective?: Collective;
    onSubmit: (data: CollectiveInput) => Promise<void>;
    onCancel: () => void;
    submitLabel: string;
}) {
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(collective?.technologies ?? []);
    const [initialDescription] = useState(() => storedDocument(collective?.description_json, collective?.description ?? ""));
    const [initialRules] = useState(() => storedDocument(collective?.rules_json, collective?.rules ?? ""));
    const [description, setDescription] = useState<RichValue>({ json: null, length: collective?.description?.length ?? 0 });
    const [rules, setRules] = useState<RichValue>({ json: null, length: collective?.rules?.length ?? 0 });
    const [richErrors, setRichErrors] = useState<{ description?: string; rules?: string }>({});
    const [serverError, setServerError] = useState<string | null>(null);
    const { register, handleSubmit, setError, watch, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: collective?.name ?? "",
            tagline: collective?.tagline ?? "",
            category: collective?.category ?? "frameworks",
            join_mode: collective?.join_mode ?? "open",
            cover_tone: collective?.cover_tone ?? "blue",
        },
    });
    const joinMode = watch("join_mode");
    const tone = watch("cover_tone");

    const onRich = (set: typeof setDescription, key: "description" | "rules") => ({ json, empty, length }: PostEditorChange) => {
        set({ json: empty ? { type: "doc", content: [] } : json, length: empty ? 0 : length });
        setRichErrors((all) => ({ ...all, [key]: undefined }));
    };

    const submit = handleSubmit(async (values) => {
        setServerError(null);
        const tooLong = {
            description: description.length > DESCRIPTION_MAX ? `${DESCRIPTION_MAX.toLocaleString("fr")} caractères maximum` : undefined,
            rules: rules.length > RULES_MAX ? `${RULES_MAX.toLocaleString("fr")} caractères maximum` : undefined,
        };
        if (tooLong.description || tooLong.rules) return setRichErrors(tooLong);
        try {
            const data = {
                ...values,
                // Champ non touché : rien n'est envoyé, le contenu enregistré reste.
                ...(description.json ? { description_json: description.json } : {}),
                ...(rules.json ? { rules_json: rules.json } : {}),
                technologies: technologies.map((t) => t.id),
            } as CollectiveInput;
            await onSubmit((collective ? changesOf(collective, data) : data) as CollectiveInput);
        } catch (err) {
            const fields = getFieldErrors(err);
            setRichErrors({ description: fields.description_json, rules: fields.rules_json });
            setServerError(applyServerErrors(fields, FIELDS, setError, getErrorMessage(err)));
        }
    });

    const counter = (length: number, max: number) => (
        <span className={cn("tabular-nums", length > max && "font-semibold text-red-600")}>
            {length.toLocaleString("fr")} / {max.toLocaleString("fr")}
        </span>
    );

    return (
        <form onSubmit={submit} noValidate>
            {serverError && <div className="mb-5"><ErrorBanner>{serverError}</ErrorBanner></div>}

            <FieldGroup className="gap-7">
                {/* 1. L'essentiel */}
                <FieldSet>
                    <FieldLegend>Le collectif</FieldLegend>
                    <div className="space-y-4">
                        <Input id="collective-name" label="Nom du collectif" placeholder="Ex. Django Kinshasa, Freelances tech RDC…"
                            error={errors.name?.message} {...register("name")} />
                        <Input id="collective-tagline" label="Accroche" placeholder="En une phrase : qui rassemblez-vous, autour de quoi ?"
                            error={errors.tagline?.message} {...register("tagline")} />
                        <Select id="collective-category" label="Catégorie" error={errors.category?.message} value={watch("category") ?? ""}
                            onValueChange={(v) => setValue("category", v as Values["category"], { shouldDirty: true, shouldValidate: true })}>
                            {(Object.entries(CATEGORIES) as [CollectiveCategory, string][]).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </Select>
                    </div>
                </FieldSet>

                <FieldSeparator />

                {/* 2. Présentation et règles, en texte riche */}
                <FieldSet>
                    <FieldLegend>Présentation &amp; règles</FieldLegend>
                    <div className="space-y-5">
                        <div>
                            <p className="mb-1.5 text-sm font-medium text-slate-800">Présentation</p>
                            <PostEditor label="Présentation" initialContent={initialDescription} onChange={onRich(setDescription, "description")}
                                placeholder="Ce que vous partagez, à qui s'adresse le collectif, vos rendez-vous…" />
                            {richErrors.description ? <FieldError className="mt-1.5">{richErrors.description}</FieldError> : (
                                <FieldDescription className="mt-1.5 flex justify-end">{counter(description.length, DESCRIPTION_MAX)}</FieldDescription>
                            )}
                        </div>
                        <div>
                            <p className="mb-1.5 text-sm font-medium text-slate-800">Règles</p>
                            <PostEditor label="Règles" initialContent={initialRules} onChange={onRich(setRules, "rules")}
                                placeholder="Restez bienveillants, pas d'auto-promotion sans contexte…" />
                            {richErrors.rules ? <FieldError className="mt-1.5">{richErrors.rules}</FieldError> : (
                                <FieldDescription className="mt-1.5 flex justify-between gap-3">
                                    <span>Astuce : une liste numérotée se lit bien.</span>
                                    {counter(rules.length, RULES_MAX)}
                                </FieldDescription>
                            )}
                        </div>
                    </div>
                </FieldSet>

                <FieldSeparator />

                {/* 3. Adhésion */}
                <FieldSet>
                    <FieldLegend>Adhésion</FieldLegend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {(Object.entries(JOIN_MODES) as [JoinMode, (typeof JOIN_MODES)[JoinMode]][]).map(([value, mode]) => {
                            const Icon = JOIN_ICONS[value];
                            const selected = joinMode === value;
                            const barred = value === "open" && collective !== undefined && !collective.can_open;
                            return (
                                <label key={value} className={cn("rounded-xl border p-3 text-xs transition-colors",
                                    barred ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                                    selected ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600" : "border-slate-200 hover:border-slate-300")}>
                                    <input type="radio" value={value} className="sr-only" disabled={barred} {...register("join_mode")} />
                                    <span className="flex items-center gap-1.5 font-semibold text-slate-900"><Icon className="size-3.5" aria-hidden="true" />{mode.label}</span>
                                    <span className="mt-1 block leading-snug text-slate-500">{mode.description}</span>
                                </label>
                            );
                        })}
                    </div>
                    {errors.join_mode && <FieldError>{errors.join_mode.message}</FieldError>}
                    {collective && !collective.can_open && (
                        <FieldDescription>
                            D&apos;autres membres ont écrit ici en sachant que seuls les membres les liraient : ce collectif ne peut plus devenir ouvert.
                        </FieldDescription>
                    )}
                    {collective?.join_mode === "invite" && joinMode !== "invite" && (
                        <FieldDescription>Le collectif et la liste de ses membres deviendront visibles de tous.</FieldDescription>
                    )}
                </FieldSet>

                <FieldSeparator />

                {/* 4. Technologies */}
                <FieldSet>
                    <FieldLegend>Technologies</FieldLegend>
                    <TechnologyPicker value={technologies} onChange={setTechnologies} max={10} label="Technologies (facultatif)"
                        placeholder="Django, Flutter, PostgreSQL…" />
                </FieldSet>

                <FieldSeparator />

                {/* 5. Affichage */}
                <FieldSet>
                    <FieldLegend>Couleur de couverture</FieldLegend>
                    <div className="flex gap-2">
                        {(Object.entries(COVER_TONES) as [CoverTone, (typeof COVER_TONES)[CoverTone]][]).map(([value, t]) => (
                            <button key={value} type="button" onClick={() => setValue("cover_tone", value)} aria-pressed={tone === value} aria-label={t.label}
                                className={cn(`size-8 rounded-full bg-gradient-to-br ${t.cover} ring-offset-2 transition`, tone === value ? "ring-2 ring-blue-600" : "hover:scale-105")} />
                        ))}
                    </div>
                </FieldSet>
            </FieldGroup>

            <FormActions pending={isSubmitting} onCancel={onCancel} submitLabel={submitLabel} />
        </form>
    );
}
