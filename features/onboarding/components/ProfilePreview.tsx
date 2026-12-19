"use client";

import { Briefcase, Building2, MapPin, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

import { itDomainLabel } from "@/features/profiles/constants";

import { COMPANY_SECTORS, EXPERIENCE_LEVELS, NEED_GOALS, labelOf, type OnboardingState } from "../types";

function initialsFrom(first: string, last: string, fallback: string): string {
    const letters = `${first.trim()[0] ?? ""}${last.trim()[0] ?? ""}`;
    return (letters || fallback.slice(0, 2)).toUpperCase();
}

/**
 * Aperçu en direct de la carte de profil, mis à jour à chaque saisie :
 * l'utilisateur voit immédiatement ce que les autres membres verront.
 */
export function ProfilePreview({ state, username }: { state: OnboardingState; username: string }) {
    const isEntrepreneur = state.accountType === "entrepreneur";
    const showCompany = state.accountType === "entrepreneur" || state.accountType === "both";
    const fullName = `${state.firstName} ${state.lastName}`.trim();
    const experience = EXPERIENCE_LEVELS.find((level) => level.value === state.experience)?.label;

    return (
        <div className="surface overflow-hidden">
            <div className={cn("h-16 bg-gradient-to-r", isEntrepreneur ? "from-orange-500 to-amber-400" : "from-blue-700 to-indigo-500")} />
            <div className="px-5 pb-5">
                <div className="-mt-8 flex items-end justify-between">
                    <span className="flex size-16 items-center justify-center rounded-full border-4 border-white bg-slate-800 font-display text-lg font-semibold text-white">
                        {initialsFrom(state.firstName, state.lastName, username || "?")}
                    </span>
                    {state.openToOpportunities && !isEntrepreneur && (
                        <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                            <Sparkles className="size-3" /> Disponible
                        </span>
                    )}
                </div>

                <p className={cn("mt-3 font-display text-base font-semibold", fullName ? "text-slate-900" : "text-slate-300")}>
                    {fullName || "Votre nom"}
                </p>
                {username && <p className="text-xs text-slate-500">@{username}</p>}
                <p className={cn("mt-1.5 text-sm leading-snug", state.headline ? "text-slate-700" : "text-slate-300")}>
                    {state.headline || (isEntrepreneur ? "Votre fonction" : "Votre titre professionnel")}
                </p>

                {(state.location || experience) && (
                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                        {state.location && (
                            <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{state.location}</span>
                        )}
                        {experience && !isEntrepreneur && (
                            <span className="inline-flex items-center gap-1"><Briefcase className="size-3.5" />{experience}</span>
                        )}
                    </div>
                )}

                {state.accountType === "it_professional" && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Domaines</p>
                        {state.itDomains.length > 0 ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {state.itDomains.map((domain) => (
                                    <span key={domain} className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-800">
                                        {itDomainLabel(domain)}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="mt-2 flex gap-1.5">
                                {[18, 12].map((width) => <span key={width} className="h-5 rounded-md bg-slate-100" style={{ width: `${width * 4}px` }} />)}
                            </div>
                        )}
                    </div>
                )}

                {!isEntrepreneur && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Compétences</p>
                        {state.skills.length > 0 ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {state.skills.slice(0, 8).map((skill) => (
                                    <span key={skill.technology.id} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                        {skill.technology.name}
                                    </span>
                                ))}
                                {state.skills.length > 8 && (
                                    <span className="px-1 py-0.5 text-xs text-slate-500">+{state.skills.length - 8}</span>
                                )}
                            </div>
                        ) : (
                            <div className="mt-2 flex gap-1.5">
                                {[14, 10, 16].map((width) => <span key={width} className="h-5 rounded-md bg-slate-100" style={{ width: `${width * 4}px` }} />)}
                            </div>
                        )}
                    </div>
                )}

                {showCompany && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Entreprise</p>
                        <div className="mt-2 flex items-center gap-2.5">
                            <span className="flex size-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                                <Building2 className="size-4.5" />
                            </span>
                            <div className="min-w-0">
                                <p className={cn("truncate text-sm font-semibold", state.hasCompany && state.companyName ? "text-slate-900" : "text-slate-400")}>
                                    {state.hasCompany ? state.companyName || "Nom de l'entreprise" : "Projet en création"}
                                </p>
                                {state.hasCompany && state.companySector && (
                                    <p className="truncate text-xs text-slate-500">{labelOf(COMPANY_SECTORS, state.companySector)}</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {isEntrepreneur && state.needGoals.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Recherche</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {state.needGoals.map((goal) => (
                                <span key={goal} className="rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-800">
                                    {labelOf(NEED_GOALS, goal)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
