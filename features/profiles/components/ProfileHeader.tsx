"use client";

import { useState } from "react";
import { Check, Pencil, Share2 } from "lucide-react";

import { BANNER_TONES } from "../constants";
import type { Profile } from "../types";
import { AvatarEditor } from "./editors/AvatarEditor";
import { ProfileAvatar } from "./ProfileAvatar";

/**
 * Carte d'identité (colonne de gauche, style GitHub) :
 * bannière, avatar, nom, @identifiant, titre, actions.
 */
export function ProfileHeader({ profile, onEdit, onChange }: {
    profile: Profile;
    onEdit: () => void;
    onChange: (profile: Profile) => void;
}) {
    const [copied, setCopied] = useState(false);
    const name = profile.user.display_name;
    const tone = BANNER_TONES[profile.banner_tone ?? "blue"];
    const subtitle = [profile.headline, profile.company].filter(Boolean).join(" · ");

    const share = async () => {
        const url = `${window.location.origin}/profile/${profile.user.username}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt("Copiez l'adresse du profil :", url);
        }
    };

    return (
        <section aria-labelledby="profile-name" className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
            {/* Bannière personnalisable, quadrillée */}
            <div aria-hidden="true" className={`relative z-0 h-36 w-full overflow-hidden rounded-md bg-gradient-to-r sm:h-44 ${tone.banner}`}>
                <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-15" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="profile-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="1" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#profile-grid)" />
                </svg>
            </div>

            <div className="relative z-10 px-2 pt-3 sm:pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                    <div className="relative z-20 -mt-14 w-fit shrink-0 sm:-mt-16">
                        {profile.is_owner ? (
                            <AvatarEditor profile={profile} name={name} onChange={onChange} />
                        ) : (
                            <div className="rounded-full bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
                                <ProfileAvatar name={name} src={profile.avatar} size="xl" />
                            </div>
                        )}
                    </div>
                    <div className="min-w-0 pt-0.5">
                        <h1 id="profile-name" className="font-display text-2xl font-bold tracking-tight break-words text-slate-900">{name}</h1>
                        <span className="font-mono text-sm font-medium text-slate-500">@{profile.user.username}</span>
                    </div>
                </div>

                {profile.open_to_opportunities && (
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <span className="size-1.5 rounded-full bg-emerald-500" /> Disponible
                    </span>
                )}

                {subtitle ? (
                    <p className="my-4 text-sm font-medium text-slate-600">{subtitle}</p>
                ) : profile.is_owner ? (
                    <button type="button" onClick={onEdit} className="my-4 block text-sm font-medium text-blue-700 hover:underline">
                        + Ajouter un titre (ex. « Développeur backend Python »)
                    </button>
                ) : (
                    <div className="h-4" />
                )}
            </div>

            <div className={`grid w-full gap-3 ${profile.is_owner ? "md:grid-cols-2" : ""}`}>
                <button type="button" onClick={() => void share()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium whitespace-nowrap text-slate-700 hover:bg-slate-50">
                    {copied ? <Check className="size-3.5 text-emerald-600" /> : <Share2 className="size-3.5" />}
                    {copied ? "Lien copié" : "Partager le profil"}
                </button>
                {profile.is_owner && (
                    <button type="button" onClick={onEdit}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-800">
                        <Pencil className="size-3.5" /> Modifier le profil
                    </button>
                )}
            </div>
        </section>
    );
}
