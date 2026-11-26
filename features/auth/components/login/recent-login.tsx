"use client";

import { Avatar } from "@/components/Avatar";
import { CURRENT_USER, SUGGESTED_DEVELOPERS } from "@/data/sangisaData";
import { useState } from "react";

export interface QuickProfileOption {
    id: string;
    name: string;
    firstName: string;
    email: string;
    role: string;
    city: string;
    initials: string;
    avatarTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
    statusNote: string;
}

export interface QuickProfileOption {
    id: string;
    name: string;
    firstName: string;
    email: string;
    role: string;
    city: string;
    initials: string;
    avatarTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
    statusNote: string;
}

export default function recentLogin() {
    const [identifier, setIdentifier] = useState('jonas@kivutech.dev');
    const [selectedProfileName, setSelectedProfileName] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    const handleQuickProfile = (profile: QuickProfileOption) => {
        setIdentifier(profile.email);
        setSelectedProfileName(profile.firstName);
        setError(null);
        setStatusMessage(
            `Profil de ${profile.name} sélectionné. Vous pouvez vous connecter directement.`,
        );
    };

    const RECENT_PROFILES: QuickProfileOption[] = [
        {
            id: CURRENT_USER.id,
            name: CURRENT_USER.name,
            firstName: 'Jonas',
            email: 'jonas@kivutech.dev',
            role: CURRENT_USER.role,
            city: 'Kinshasa',
            initials: CURRENT_USER.initials,
            avatarTone: CURRENT_USER.avatarTone,
            statusNote: 'En ligne · KivuTech Labs',
        },
        {
            id: SUGGESTED_DEVELOPERS[0].id,
            name: SUGGESTED_DEVELOPERS[0].name,
            firstName: 'Amina',
            email: 'amina@dakargeo.io',
            role: SUGGESTED_DEVELOPERS[0].role,
            city: 'Dakar',
            initials: SUGGESTED_DEVELOPERS[0].initials,
            avatarTone: SUGGESTED_DEVELOPERS[0].avatarTone,
            statusNote: 'Active il y a 5 min · DakarGeo',
        },
    ];

    return <>
        {/* Bloc "Connexions récentes" façon Facebook sur /login */}
        <div className="space-y-3">
            <div>
                <h2 className="font-display text-sm font-semibold text-slate-800">
                    Connexions récentes
                </h2>
                <p className="text-xs text-slate-500">
                    Cliquez sur un profil pour pré-remplir votre accès en un geste.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                {RECENT_PROFILES.map((profile) => {
                    const isSelected = selectedQuickEmail === profile.email;
                    return (
                        <button
                            key={profile.id}
                            type="button"
                            onClick={() => onQuickSelectProfile?.(profile)}
                            className={`group relative overflow-hidden rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${isSelected
                                ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-sm'
                                : 'border-slate-200/90 shadow-xs'
                                }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="relative">
                                    <Avatar
                                        initials={profile.initials}
                                        name={profile.name}
                                        tone={profile.avatarTone}
                                        size="lg"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500"
                                    />
                                </div>
                                {isSelected && (
                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                                        Sélectionné
                                    </span>
                                )}
                            </div>
                            <p className="mt-3 truncate font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                                {profile.name}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                {profile.city} · {profile.statusNote.split('·')[0].trim()}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    </>
}