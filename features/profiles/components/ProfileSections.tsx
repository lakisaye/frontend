"use client";

import type { ReactNode } from "react";
import { Briefcase, Building2, CalendarDays, ExternalLink, GraduationCap, MapPin, Pencil, Plus } from "lucide-react";

import { formatPeriod, formatYears, memberSince, SKILL_LEVELS } from "../constants";
import type { Education, Experience, Profile, ProfileLink, ProfileSkill } from "../types";
import { SortableList } from "./editors/SortableList";
import { LinkIcon, prettyUrl } from "./LinkIcon";
import { Hint } from "@/components/shared/Hint";

// --- Briques communes --------------------------------------------------------

/** Carte de la colonne latérale (titre compact + action texte « Éditer » / « Gérer »). */
export function SideCard({ id, title, action, children }: {
    id: string;
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 surface p-5">
            <div className="flex items-center justify-between gap-2">
                <h2 id={`${id}-title`} className="font-display text-sm font-semibold text-slate-900">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

/** Carte de la colonne principale (onglets). */
export function MainCard({ id, title, description, action, children }: {
    id: string;
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 surface p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 id={`${id}-title`} className="font-display text-base font-semibold text-slate-900">{title}</h2>
                    {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

export function TextAction({ label, onClick, children }: { label?: string; onClick: () => void; children: ReactNode }) {
    return (
        <button type="button" onClick={onClick} aria-label={label}
            className="text-xs font-medium text-blue-700 hover:underline">
            {children}
        </button>
    );
}

export function IconButton({ label, onClick, icon = "edit" }: { label: string; onClick: () => void; icon?: "edit" | "add" }) {
    const Icon = icon === "add" ? Plus : Pencil;
    return (
        <Hint label={label}>
            <button type="button" onClick={onClick} aria-label={label}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                <Icon className="size-4" />
            </button>
        </Hint>
    );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button type="button" onClick={onClick} aria-label={label}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <Plus className="size-3.5" /> Ajouter
        </button>
    );
}

function EmptyHint({ children, onClick }: { children: ReactNode; onClick: () => void }) {
    return (
        <button type="button" onClick={onClick}
            className="mt-3 w-full rounded-lg border border-dashed border-slate-200 px-4 py-4 text-xs text-slate-500 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700">
            {children}
        </button>
    );
}

// --- Colonne latérale --------------------------------------------------------

/** Présentation + métadonnées sobres (entreprise, lieu, ancienneté). */
export function AboutSection({ profile, onEdit }: { profile: Profile; onEdit: () => void }) {
    const isOwner = profile.is_owner;
    const bio = profile.bio ?? "";
    return (
        <SideCard id="about" title="Présentation"
            action={isOwner && bio ? <TextAction label="Modifier la présentation" onClick={onEdit}>Éditer</TextAction> : undefined}>
            {bio ? (
                <p className="mt-2.5 text-sm leading-relaxed whitespace-pre-line text-slate-700">{bio}</p>
            ) : isOwner ? (
                <EmptyHint onClick={onEdit}>Présentez-vous en quelques lignes : ce que vous construisez, ce qui vous motive.</EmptyHint>
            ) : (
                <p className="mt-2.5 text-sm text-slate-500">Aucune présentation ajoutée pour le moment.</p>
            )}

            <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                {profile.company && (
                    <div className="flex items-center gap-2">
                        <Building2 className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <dt className="sr-only">Entreprise</dt>
                        <dd className="font-medium text-slate-800">{profile.company}</dd>
                    </div>
                )}
                {profile.location && (
                    <div className="flex items-center gap-2">
                        <MapPin className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <dt className="sr-only">Localisation</dt>
                        <dd>{profile.location}</dd>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <CalendarDays className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <dt className="sr-only">Ancienneté</dt>
                    <dd>Membre depuis {memberSince(profile.user.date_joined)}</dd>
                </div>
            </dl>
        </SideCard>
    );
}

function LevelDots({ level }: { level: ProfileSkill["level"] }) {
    const info = SKILL_LEVELS.find((l) => l.value === level) ?? SKILL_LEVELS[1];
    return (
        <span className="flex gap-0.5" title={info.label} aria-label={info.label}>
            {[1, 2, 3, 4].map((i) => (
                <span key={i} className={`size-1.5 rounded-full ${i <= info.dots ? "bg-blue-600" : "bg-slate-200"}`} />
            ))}
        </span>
    );
}

/** Compétences techniques (aperçu compact dans la colonne latérale). */
export function SkillsSection({ skills, isOwner, onEdit }: { skills: ProfileSkill[]; isOwner: boolean; onEdit: () => void }) {
    if (skills.length === 0 && !isOwner) return null;
    return (
        <SideCard id="skills" title="Compétences techniques"
            action={isOwner ? <TextAction label="Gérer les compétences" onClick={onEdit}>Éditer</TextAction> : undefined}>
            {skills.length === 0 ? (
                <EmptyHint onClick={onEdit}>Ajoutez les technologies que vous maîtrisez.</EmptyHint>
            ) : (
                <ul className="mt-3 space-y-2">
                    {skills.map((skill) => (
                        <li key={skill.id} className="flex items-center justify-between gap-3 text-xs">
                            <span className="truncate font-medium text-slate-800">{skill.technology.name}</span>
                            <LevelDots level={skill.level} />
                        </li>
                    ))}
                </ul>
            )}
        </SideCard>
    );
}

/** Liens professionnels : lecture pour tous, gestion (ajout, ordre, édition) pour le propriétaire. */
export function LinksSection({ items, isOwner, onAdd, onEdit, onReorder }: ListSectionProps<ProfileLink>) {
    if (items.length === 0 && !isOwner) return null;
    return (
        <SideCard id="links" title="Liens professionnels"
            action={isOwner && items.length < 8 ? <TextAction label="Ajouter un lien" onClick={onAdd}>Ajouter</TextAction> : undefined}>
            {items.length === 0 ? (
                <EmptyHint onClick={onAdd}>GitHub, portfolio, LinkedIn… montrez votre travail.</EmptyHint>
            ) : (
                <SortableList items={items} enabled={isOwner && items.length > 1} onReorder={onReorder} className="mt-3 space-y-1.5"
                    renderItem={(link, handle) => (
                        <div className="group flex items-center gap-1.5 text-xs">
                            {handle}
                            <a href={link.url} target="_blank" rel="noopener noreferrer nofollow"
                                className="inline-flex min-w-0 flex-1 items-center gap-2 font-medium text-blue-700 hover:underline">
                                <LinkIcon kind={link.kind} className="size-3.5 shrink-0" />
                                <span className="truncate">{link.label || prettyUrl(link.url)}</span>
                                <ExternalLink className="size-3 shrink-0 opacity-50" aria-hidden="true" />
                            </a>
                            {isOwner && (
                                <span className="opacity-60 group-hover:opacity-100">
                                    <IconButton label={`Modifier le lien ${link.label || prettyUrl(link.url)}`} onClick={() => onEdit(link)} />
                                </span>
                            )}
                        </div>
                    )} />
            )}
        </SideCard>
    );
}

// --- Colonne principale (onglets) --------------------------------------------

interface ListSectionProps<T> {
    items: T[];
    isOwner: boolean;
    onAdd: () => void;
    onEdit: (item: T) => void;
    onReorder: (items: T[]) => void;
}

/** Onglet Compétences : compétences regroupées par niveau. */
export function SkillsByLevel({ skills, isOwner, onEdit }: { skills: ProfileSkill[]; isOwner: boolean; onEdit: () => void }) {
    return (
        <MainCard id="skills-detail" title="Compétences" description="Technologies du catalogue Lakisaye, par niveau déclaré."
            action={isOwner ? <IconButton label="Gérer les compétences" onClick={onEdit} /> : undefined}>
            {skills.length === 0 ? (
                isOwner ? <EmptyHint onClick={onEdit}>Ajoutez les technologies que vous maîtrisez.</EmptyHint>
                    : <p className="text-sm text-slate-500">Aucune compétence renseignée.</p>
            ) : (
                <div className="space-y-4">
                    {[...SKILL_LEVELS].reverse().map((level) => {
                        const group = skills.filter((s) => s.level === level.value);
                        if (group.length === 0) return null;
                        return (
                            <div key={level.value}>
                                <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
                                    <LevelDots level={level.value} /> {level.label}
                                </p>
                                <ul className="flex flex-wrap gap-2">
                                    {group.map((s) => (
                                        <li key={s.id} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800">
                                            {s.technology.name}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            )}
        </MainCard>
    );
}

export function ExperienceSection({ items, isOwner, onAdd, onEdit, onReorder }: ListSectionProps<Experience>) {
    return (
        <MainCard id="experiences" title="Expériences professionnelles"
            description={isOwner && items.length > 1 ? "Glissez pour changer l'ordre d'affichage." : undefined}
            action={isOwner ? <AddButton label="Ajouter une expérience" onClick={onAdd} /> : undefined}>
            {items.length === 0 ? (
                isOwner ? <EmptyHint onClick={onAdd}>Ajoutez votre poste actuel ou une expérience passée.</EmptyHint>
                    : <p className="text-sm text-slate-500">Aucune expérience renseignée.</p>
            ) : (
                <SortableList items={items} enabled={isOwner && items.length > 1} onReorder={onReorder} className="divide-y divide-slate-100"
                    renderItem={(exp, handle) => (
                        <div className="group flex gap-3 py-3">
                            {handle}
                            <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                <Briefcase className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-900">{exp.title}</p>
                                <p className="mt-0.5 text-xs text-slate-600">{exp.company}{exp.location ? ` · ${exp.location}` : ""}</p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                                    {formatPeriod(exp.start_date, exp.end_date)}
                                    {exp.is_current && <span className="ml-2 rounded-full bg-emerald-50 px-1.5 py-0.5 font-sans font-medium text-emerald-700">Actuel</span>}
                                </p>
                                {exp.description && <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-600">{exp.description}</p>}
                            </div>
                            {isOwner && <div className="opacity-60 group-hover:opacity-100"><IconButton label={`Modifier ${exp.title}`} onClick={() => onEdit(exp)} /></div>}
                        </div>
                    )} />
            )}
        </MainCard>
    );
}

export function EducationSection({ items, isOwner, onAdd, onEdit, onReorder }: ListSectionProps<Education>) {
    return (
        <MainCard id="educations" title="Formations & diplômes"
            description={isOwner && items.length > 1 ? "Glissez pour changer l'ordre d'affichage." : undefined}
            action={isOwner ? <AddButton label="Ajouter une formation" onClick={onAdd} /> : undefined}>
            {items.length === 0 ? (
                isOwner ? <EmptyHint onClick={onAdd}>Ajoutez un diplôme, une certification ou un bootcamp.</EmptyHint>
                    : <p className="text-sm text-slate-500">Aucune formation renseignée.</p>
            ) : (
                <SortableList items={items} enabled={isOwner && items.length > 1} onReorder={onReorder} className="divide-y divide-slate-100"
                    renderItem={(edu, handle) => (
                        <div className="group flex gap-3 py-3">
                            {handle}
                            <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                <GraduationCap className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-900">{edu.degree}{edu.field_of_study ? ` · ${edu.field_of_study}` : ""}</p>
                                <p className="mt-0.5 text-xs text-slate-600">{edu.school}</p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">{formatYears(edu.start_year, edu.end_year)}</p>
                                {edu.description && <p className="mt-2 text-xs whitespace-pre-line text-slate-600">{edu.description}</p>}
                            </div>
                            {isOwner && <div className="opacity-60 group-hover:opacity-100"><IconButton label={`Modifier ${edu.school}`} onClick={() => onEdit(edu)} /></div>}
                        </div>
                    )} />
            )}
        </MainCard>
    );
}

/** Vue d'ensemble : aperçu du parcours (2 expériences, 2 formations). */
export function JourneyPreview({ profile, onOpen }: { profile: Profile; onOpen: (tab: "experience" | "formations") => void }) {
    const { experiences, educations } = profile;
    if (experiences.length === 0 && educations.length === 0) return null;
    return (
        <MainCard id="journey" title="Expériences & Formations"
            action={<TextAction onClick={() => onOpen(experiences.length ? "experience" : "formations")}>Voir le parcours complet →</TextAction>}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {experiences.length > 0 && (
                    <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500">Expériences récentes</p>
                        {experiences.slice(0, 2).map((exp) => (
                            <div key={exp.id} className="border-t border-slate-100 pt-2.5 text-xs">
                                <p className="font-semibold text-slate-900">{exp.title}</p>
                                <p className="mt-0.5 text-slate-600">{exp.company}{exp.location ? ` · ${exp.location}` : ""}</p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">{formatPeriod(exp.start_date, exp.end_date)}</p>
                            </div>
                        ))}
                    </div>
                )}
                {educations.length > 0 && (
                    <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500">Formations</p>
                        {educations.slice(0, 2).map((edu) => (
                            <div key={edu.id} className="border-t border-slate-100 pt-2.5 text-xs">
                                <p className="font-semibold text-slate-900">{edu.degree}</p>
                                <p className="mt-0.5 text-slate-600">{edu.school}</p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">{formatYears(edu.start_year, edu.end_year)}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </MainCard>
    );
}
