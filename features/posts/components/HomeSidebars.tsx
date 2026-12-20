"use client";

import Link from "next/link";

import { Skeleton } from "@/components/shared/skeletons";
import { BANNER_TONES, ProfileAvatar, profileCompletion, type Profile } from "@/features/profiles";

/** Colonne gauche : résumé de mon profil (données réelles), au style de la maquette. */
export function MyProfileCard({ profile }: { profile: Profile | null }) {
    if (!profile) return <div role="status" aria-label="Chargement du profil"><Skeleton className="h-64 rounded-xl" /></div>;
    const name = profile.user.display_name;
    const { percent } = profileCompletion(profile);
    const meta = [profile.company, profile.location].filter(Boolean).join(" · ");
    return (
        <section aria-label="Mon profil" className="overflow-hidden surface">
            <div aria-hidden="true" className={`h-20 w-full bg-gradient-to-r ${BANNER_TONES[profile.banner_tone ?? "blue"].banner}`} />
            <div className="px-5 pb-5 text-center">
                <div className="-mt-9 flex justify-center">
                    <div className="rounded-full bg-white p-1"><ProfileAvatar name={name} src={profile.avatar} size="lg" /></div>
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-slate-900">{name}</h2>
                <p className="text-xs font-medium text-slate-600">{profile.headline || `@${profile.user.username}`}</p>
                {meta && <p className="mt-0.5 text-xs text-slate-400">{meta}</p>}

                {percent < 100 && (
                    <Link href="/profile" className="mt-4 block rounded-lg bg-slate-50 px-3 py-2 text-left hover:bg-blue-50/60">
                        <span className="flex items-center justify-between text-[11px] font-medium text-slate-600">
                            Profil complété <span className="tabular-nums text-blue-700">{percent} %</span>
                        </span>
                        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-slate-200">
                            <span className="block h-full rounded-full bg-blue-600" style={{ width: `${percent}%` }} />
                        </span>
                    </Link>
                )}

                <Link href="/profile"
                    className="mt-4 block w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50">
                    Mon profil développeur
                </Link>
            </div>
        </section>
    );
}

