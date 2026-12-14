"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Users } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar, profileQuery } from "@/features/profiles";
import { usePrefetchOnIntent } from "@/lib/api/use-prefetch";

import type { Member } from "../types";
import { FollowButton } from "./FollowButton";

/** Carte d'un développeur dans l'annuaire. */
export function MemberCard({ member }: { member: Member }) {
    const { user } = useSession();
    const self = user?.username === member.username;
    const prefetch = usePrefetchOnIntent(profileQuery(member.username));
    const [followers, setFollowers] = useState(member.followers_count);
    return (
        <article {...prefetch} className="relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <ProfileAvatar name={member.display_name} src={member.avatar} size="md" />
                        <div className="min-w-0">
                            <h2 className="truncate font-display text-base font-bold text-slate-900">
                                <Link href={`/profile/${member.username}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                                    {member.display_name}
                                </Link>
                            </h2>
                            <p className="truncate font-mono text-xs text-slate-500">@{member.username}</p>
                        </div>
                    </div>
                    {!self && (
                        <div className="relative z-10">
                            <FollowButton username={member.username} following={member.is_following}
                                onChange={(stats) => setFollowers(stats.followers_count)} />
                        </div>
                    )}
                </div>
                <p className="mt-3 line-clamp-2 min-h-8 text-xs leading-relaxed text-slate-600">
                    {member.headline || <span className="text-slate-400">Pas encore de titre.</span>}
                </p>
                {member.skills.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Compétences">
                        {member.skills.map((skill) => (
                            <li key={skill} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">{skill}</li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3.5 text-xs text-slate-500 tabular-nums">
                <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5" aria-hidden="true" />
                    <strong className="text-slate-900">{followers}</strong> abonné{followers > 1 ? "s" : ""}
                </span>
                {member.location && (
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden="true" />{member.location}</span>
                )}
                {member.open_to_opportunities && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" /> Disponible
                    </span>
                )}
                {member.follows_you && !self && <span className="rounded bg-slate-100 px-1.5 text-[10px] text-slate-600">vous suit</span>}
            </div>
        </article>
    );
}
