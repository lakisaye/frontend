"use client";

import Link from "next/link";

import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";

import type { Member } from "../types";
import { FollowButton } from "./FollowButton";

/** Ligne compacte d'un membre (suggestions, listes d'abonnés). */
export function MemberRow({ member, onFollowChange }: { member: Member; onFollowChange?: (following: boolean) => void }) {
    const { user } = useSession();
    const self = user?.username === member.username;
    return (
        <li className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <Link href={`/profile/${member.username}`} className="group flex min-w-0 items-center gap-2.5">
                <ProfileAvatar name={member.display_name} src={member.avatar} size="sm" />
                <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700">{member.display_name}</span>
                    <span className="block truncate text-[11px] text-slate-500">
                        {member.headline || `@${member.username}`}
                        {member.follows_you && !self && <span className="ml-1 rounded bg-slate-100 px-1 text-[10px] text-slate-600">vous suit</span>}
                    </span>
                </span>
            </Link>
            {!self && (
                <FollowButton username={member.username} following={member.is_following}
                    onChange={(stats) => onFollowChange?.(stats.is_following)} />
            )}
        </li>
    );
}
