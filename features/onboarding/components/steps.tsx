"use client";

import {
    BarChart3,
    Briefcase,
    Building2,
    Cloud,
    Code2,
    Database,
    Globe,
    Headset,
    Layers,
    Lightbulb,
    Link2,
    MapPin,
    Monitor,
    Network,
    Plug,
    Server,
    ServerCog,
    ShieldCheck,
    ShoppingBag,
    Smartphone,
    Workflow,
    Wrench,
    X,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { IT_DOMAINS, itDomainLabel } from "@/features/profiles/constants";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { cn } from "@/lib/utils";

import {
    COMPANY_SECTORS,
    COMPANY_SIZES,
    EXPERIENCE_LEVELS,
    LOOKING_FOR,
    NEED_COLLABORATION,
    NEED_GOALS,
    NEED_TIMELINES,
    SKILL_LEVELS,
    labelOf,
    type AccountType,
    type OnboardingState,
} from "../types";
import { ChoiceGroup, OptionCard, Pill, TextAreaField, TextField, toggleValue } from "./fields";

export interface StepProps {
    state: OnboardingState;
    update: (patch: Partial<OnboardingState>) => void;
}

/* ------------------------------------------------------------------ */
/* Étape 0 — Type de compte                                            */
/* ------------------------------------------------------------------ */

const ROLE_CHOICES: {
    value: AccountType;
    title: string;
    description: string;
    perks: string[];
    icon: ComponentType<{ className?: string }>;
}[] = [
        {
            value: "developer",
            title: "Je développe",
            description: "Développeur·se, étudiant·e ou professionnel·le du numérique.",
            perks: ["Portfolio technique", "Collectifs & entraide", "Opportunités ciblées"],
            icon: Code2,
        },
        {
            value: "it_professional",
            title: "Je suis informaticien·ne",
            description: "Réseaux, systèmes, cybersécurité, cloud, support… sans forcément développer.",
            perks: ["Domaines d'expertise", "Outils & technologies", "Missions et emplois IT"],
            icon: Server,
        },
        {
            value: "entrepreneur",
            title: "Je suis recruteur·se",
            description: "Entrepreneur·e ou porteur·se de projet, sans connaissances techniques requises.",
            perks: ["Page entreprise", "Décrire votre besoin", "Profils recommandés"],
            icon: Briefcase,
        },
        {
            value: "both",
            title: "Je fais tout",
            description: "Fondateur·rice technique, freelance qui monte son studio, CTO…",
            perks: ["Profil développeur", "Page entreprise", "Recrutement"],
            icon: Layers,
        },
    ];

export function RoleStep({ state, update }: StepProps) {
    return (
        <div role="radiogroup" aria-label="Type de compte" className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {ROLE_CHOICES.map((choice) => {
                const selected = state.accountType === choice.value;
                const Icon = choice.icon;
                return (
                    <button
                        key={choice.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => update({ accountType: choice.value })}
                        className={cn(
                            "group relative flex flex-col rounded-xl border bg-white p-4 text-left transition-[border-color,box-shadow] duration-150",
                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
                            selected
                                ? "border-blue-700 ring-4 ring-blue-700/10"
                                : "border-slate-200 hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]",
                        )}
                    >
                        <div className="flex items-start justify-between">
                            <span className={cn(
                                "flex size-10 items-center justify-center rounded-lg transition-colors",
                                selected ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700",
                            )}>
                                <Icon className="size-5" />
                            </span>
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "flex size-4.5 items-center justify-center rounded-full border",
                                    selected ? "border-blue-700 bg-blue-700" : "border-slate-300",
                                )}
                            >
                                {selected && <span className="size-1.5 rounded-full bg-white" />}
                            </span>
                        </div>
                        <span className="mt-4 font-display text-base font-semibold text-slate-900">{choice.title}</span>
                        <span className="mt-1 text-xs leading-relaxed text-slate-500">{choice.description}</span>
                        <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                            {choice.perks.map((perk) => (
                                <li key={perk} className="flex items-center gap-2 text-xs text-slate-600">
                                    <span className={cn("size-1 rounded-full", selected ? "bg-blue-700" : "bg-slate-400")} />
                                    {perk}
                                </li>
                            ))}
                        </ul>
                    </button>
                );
            })}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Identité                                                            */
/* ------------------------------------------------------------------ */

export function IdentityStep({ state, update }: StepProps) {
    const isEntrepreneur = state.accountType === "entrepreneur";
    const isItProfessional = state.accountType === "it_professional";
    return (
        <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField label="Prénom" value={state.firstName} onChange={(firstName) => update({ firstName })} placeholder="Amani" maxLength={60} />
                <TextField label="Nom" value={state.lastName} onChange={(lastName) => update({ lastName })} placeholder="Kabila" maxLength={60} />
            </div>
            <TextField
                label={isEntrepreneur ? "Votre fonction" : "Titre professionnel"}
                value={state.headline}
                onChange={(headline) => update({ headline })}
                placeholder={isEntrepreneur ? "Fondatrice de Mbote Market" : isItProfessional ? "Administrateur systèmes & réseaux" : "Développeuse backend Python & API"}
                maxLength={120}
            />
            <TextField
                label="Localisation"
                optional
                icon={MapPin}
                value={state.location}
                onChange={(location) => update({ location })}
                placeholder="Kinshasa, RDC"
                maxLength={100}
            />
            <TextAreaField
                label="Présentation"
                optional
                value={state.bio}
                onChange={(bio) => update({ bio })}
                placeholder={isEntrepreneur
                    ? "Votre activité, vos clients, ce que vous souhaitez construire…"
                    : "Vos domaines d'expertise, les projets dont vous êtes fier·e, ce que vous cherchez…"}
            />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Domaines (informaticien)                                            */
/* ------------------------------------------------------------------ */

const DOMAIN_ICONS: Record<string, ComponentType<{ className?: string }>> = {
    general: Monitor,
    networks: Network,
    systems: ServerCog,
    cybersecurity: ShieldCheck,
    cloud_devops: Cloud,
    databases: Database,
    data: BarChart3,
    support: Headset,
    hardware: Wrench,
    it_management: Briefcase,
};

export function DomainsStep({ state, update }: StepProps) {
    return (
        <ChoiceGroup legend="Domaines d'intervention" hint="Au moins un, plusieurs choix possibles." className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {IT_DOMAINS.map((domain) => (
                <OptionCard
                    key={domain.value}
                    multiple
                    icon={DOMAIN_ICONS[domain.value]}
                    label={domain.label}
                    hint={domain.hint}
                    selected={state.itDomains.includes(domain.value)}
                    onSelect={() => update({ itDomains: toggleValue(state.itDomains, domain.value) })}
                />
            ))}
        </ChoiceGroup>
    );
}

/* ------------------------------------------------------------------ */
/* Compétences (développeur, informaticien)                            */
/* ------------------------------------------------------------------ */

export function SkillsStep({ state, update }: StepProps) {
    const setTechnologies = (technologies: SelectedTechnology[]) => {
        const previous = new Map(state.skills.map((skill) => [skill.technology.id, skill.level]));
        update({
            skills: technologies.map((technology) => ({
                technology,
                level: previous.get(technology.id) ?? "intermediate",
            })),
        });
    };

    return (
        <div className="space-y-5">
            <TechnologyPicker
                label="Technologies"
                value={state.skills.map((skill) => skill.technology)}
                onChange={setTechnologies}
                max={10}
                placeholder={state.accountType === "it_professional"
                    ? "Linux, Windows Server, Cisco, AWS, PostgreSQL…"
                    : "Python, React, Flutter, PostgreSQL…"}
            />

            {state.skills.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500">
                        <span>Technologie</span>
                        <span>Niveau</span>
                    </div>
                    <ul className="divide-y divide-slate-100">
                        {state.skills.map((skill) => (
                            <li key={skill.technology.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                                <div className="flex min-w-0 items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => update({ skills: state.skills.filter((s) => s.technology.id !== skill.technology.id) })}
                                        aria-label={`Retirer ${skill.technology.name}`}
                                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                    <span className="truncate text-sm font-medium text-slate-900">{skill.technology.name}</span>
                                </div>
                                <div role="radiogroup" aria-label={`Niveau en ${skill.technology.name}`} className="inline-flex rounded-lg bg-slate-100 p-0.5">
                                    {SKILL_LEVELS.map((level) => {
                                        const selected = skill.level === level.value;
                                        return (
                                            <button
                                                key={level.value}
                                                type="button"
                                                role="radio"
                                                aria-checked={selected}
                                                onClick={() => update({
                                                    skills: state.skills.map((s) => s.technology.id === skill.technology.id ? { ...s, level: level.value } : s),
                                                })}
                                                className={cn(
                                                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                                                    selected ? "bg-white text-blue-800 shadow-xs" : "text-slate-500 hover:text-slate-800",
                                                )}
                                            >
                                                {level.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center">
                    <Code2 className="mx-auto size-6 text-slate-400" />
                    <p className="mt-2 text-sm font-medium text-slate-700">Aucune technologie pour l&apos;instant</p>
                    <p className="mt-0.5 text-xs text-slate-500">Recherchez dans le catalogue ci-dessus pour les ajouter.</p>
                </div>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Situation (développeur)                                             */
/* ------------------------------------------------------------------ */

export function SituationStep({ state, update }: StepProps) {
    return (
        <div className="space-y-6">
            <ChoiceGroup legend="Niveau d'expérience" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {EXPERIENCE_LEVELS.map((level) => (
                    <OptionCard
                        key={level.value}
                        label={level.label}
                        hint={level.hint}
                        selected={state.experience === level.value}
                        onSelect={() => update({ experience: level.value })}
                    />
                ))}
            </ChoiceGroup>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div>
                    <p className="text-sm font-semibold text-slate-900">Ouvert·e aux opportunités</p>
                    <p className="mt-0.5 text-xs text-slate-500">Un badge discret sur votre profil signale aux entreprises que vous êtes disponible.</p>
                </div>
                <button
                    type="button"
                    role="switch"
                    aria-checked={state.openToOpportunities}
                    aria-label="Ouvert aux opportunités"
                    onClick={() => update({ openToOpportunities: !state.openToOpportunities })}
                    className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
                        state.openToOpportunities ? "bg-emerald-600" : "bg-slate-300",
                    )}
                >
                    <span className={cn(
                        "inline-block size-5 rounded-full bg-white shadow transition-transform",
                        state.openToOpportunities ? "translate-x-5.5" : "translate-x-0.5",
                    )} />
                </button>
            </div>

            <ChoiceGroup legend="Ce que vous recherchez" hint="Plusieurs choix possibles." className="flex flex-wrap gap-2">
                {LOOKING_FOR.map((choice) => (
                    <Pill
                        key={choice.value}
                        multiple
                        label={choice.label}
                        selected={state.lookingFor.includes(choice.value)}
                        onSelect={() => update({ lookingFor: toggleValue(state.lookingFor, choice.value) })}
                    />
                ))}
            </ChoiceGroup>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Entreprise                                                          */
/* ------------------------------------------------------------------ */

export function CompanyStep({ state, update }: StepProps) {
    return (
        <div className="space-y-6">
            <div role="radiogroup" aria-label="Avez-vous une entreprise ?" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <OptionCard
                    icon={Building2}
                    label="J'ai une entreprise"
                    hint="Société, association, commerce…"
                    selected={state.hasCompany}
                    onSelect={() => update({ hasCompany: true })}
                />
                <OptionCard
                    icon={Lightbulb}
                    label="C'est encore un projet"
                    hint="Vous pourrez créer la page plus tard"
                    selected={!state.hasCompany}
                    onSelect={() => update({ hasCompany: false })}
                />
            </div>

            {state.hasCompany && (
                <div className="space-y-5 rounded-xl border border-slate-200 p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField label="Nom de l'entreprise" value={state.companyName} onChange={(companyName) => update({ companyName })} placeholder="Mbote Market" maxLength={120} />
                        <TextField label="Site web" optional type="url" icon={Link2} value={state.companyWebsite} onChange={(companyWebsite) => update({ companyWebsite })} placeholder="mbote.cd" maxLength={200} />
                    </div>
                    <div>
                        <label htmlFor="onb-sector" className="block text-sm font-medium text-slate-800">Secteur d&apos;activité</label>
                        <select
                            id="onb-sector"
                            value={state.companySector}
                            onChange={(event) => update({ companySector: event.target.value })}
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
                        >
                            <option value="">Choisir un secteur…</option>
                            {COMPANY_SECTORS.map((sector) => <option key={sector.value} value={sector.value}>{sector.label}</option>)}
                        </select>
                    </div>
                    <ChoiceGroup legend="Taille de l'équipe" className="flex flex-wrap gap-2">
                        {COMPANY_SIZES.map((size) => (
                            <Pill
                                key={size.value}
                                label={size.label}
                                selected={state.companySize === size.value}
                                onSelect={() => update({ companySize: size.value })}
                            />
                        ))}
                    </ChoiceGroup>
                </div>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Besoin (entrepreneur)                                               */
/* ------------------------------------------------------------------ */

const GOAL_ICONS: Record<string, ComponentType<{ className?: string }>> = {
    website: Globe,
    mobile_app: Smartphone,
    ecommerce: ShoppingBag,
    automation: Workflow,
    integration: Plug,
    advice: Lightbulb,
};

export function NeedStep({ state, update }: StepProps) {
    return (
        <div className="space-y-6">
            <ChoiceGroup legend="Que voulez-vous réaliser ?" hint="Plusieurs choix possibles." className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {NEED_GOALS.map((goal) => (
                    <OptionCard
                        key={goal.value}
                        multiple
                        icon={GOAL_ICONS[goal.value]}
                        label={goal.label}
                        hint={goal.hint}
                        selected={state.needGoals.includes(goal.value)}
                        onSelect={() => update({ needGoals: toggleValue(state.needGoals, goal.value) })}
                    />
                ))}
            </ChoiceGroup>

            <ChoiceGroup legend="Comment souhaitez-vous collaborer ?" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {NEED_COLLABORATION.map((choice) => (
                    <OptionCard
                        key={choice.value}
                        multiple
                        label={choice.label}
                        hint={choice.hint}
                        selected={state.needCollaboration.includes(choice.value)}
                        onSelect={() => update({ needCollaboration: toggleValue(state.needCollaboration, choice.value) })}
                    />
                ))}
            </ChoiceGroup>

            <ChoiceGroup legend="Pour quand ?" className="flex flex-wrap gap-2">
                {NEED_TIMELINES.map((choice) => (
                    <Pill
                        key={choice.value}
                        label={choice.label}
                        selected={state.needTimeline === choice.value}
                        onSelect={() => update({ needTimeline: choice.value })}
                    />
                ))}
            </ChoiceGroup>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Récapitulatif                                                       */
/* ------------------------------------------------------------------ */

export function RecapStep({ state, goTo }: StepProps & { goTo: (step: "identity" | "domains" | "skills" | "situation" | "company" | "need") => void }) {
    const isDeveloper = state.accountType !== "entrepreneur";
    const isEntrepreneur = state.accountType === "entrepreneur" || state.accountType === "both";
    const fullName = `${state.firstName} ${state.lastName}`.trim();

    return (
        <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            <RecapRow label="Identité" onEdit={() => goTo("identity")}>
                {fullName || <Empty />}
                {state.headline && <span className="block text-slate-500">{state.headline}</span>}
            </RecapRow>
            {state.accountType === "it_professional" && (
                <RecapRow label="Domaines" onEdit={() => goTo("domains")}>
                    {state.itDomains.length ? state.itDomains.map(itDomainLabel).join(", ") : <Empty />}
                </RecapRow>
            )}
            {isDeveloper && (
                <>
                    <RecapRow label="Compétences" onEdit={() => goTo("skills")}>
                        {state.skills.length
                            ? state.skills.map((skill) => skill.technology.name).join(", ")
                            : <Empty />}
                    </RecapRow>
                    <RecapRow label="Situation" onEdit={() => goTo("situation")}>
                        {state.experience ? EXPERIENCE_LEVELS.find((l) => l.value === state.experience)?.label : <Empty />}
                        {state.openToOpportunities && <span className="block text-emerald-700">Ouvert·e aux opportunités</span>}
                    </RecapRow>
                </>
            )}
            {isEntrepreneur && (
                <RecapRow label="Entreprise" onEdit={() => goTo("company")}>
                    {state.hasCompany
                        ? state.companyName || <Empty />
                        : "Projet en cours de création"}
                    {state.hasCompany && state.companySector && (
                        <span className="block text-slate-500">{labelOf(COMPANY_SECTORS, state.companySector)}</span>
                    )}
                </RecapRow>
            )}
            {state.accountType === "entrepreneur" && (
                <RecapRow label="Besoin" onEdit={() => goTo("need")}>
                    {state.needGoals.length ? state.needGoals.map((goal) => labelOf(NEED_GOALS, goal)).join(", ") : <Empty />}
                    {state.needTimeline && <span className="block text-slate-500">{labelOf(NEED_TIMELINES, state.needTimeline)}</span>}
                </RecapRow>
            )}
        </dl>
    );
}

function RecapRow({ label, onEdit, children }: { label: string; onEdit: () => void; children: ReactNode }) {
    return (
        <div className="grid grid-cols-[7rem_1fr_auto] items-start gap-3 px-4 py-3.5 text-sm sm:grid-cols-[9rem_1fr_auto]">
            <dt className="font-medium text-slate-500">{label}</dt>
            <dd className="min-w-0 text-slate-900">{children}</dd>
            <button type="button" onClick={onEdit} className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline">
                Modifier
            </button>
        </div>
    );
}

function Empty() {
    return <span className="text-slate-400">Non renseigné</span>;
}
