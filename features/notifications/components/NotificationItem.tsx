"use client";

import { Bell, Check, CornerDownRight, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";

import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { timeAgo } from "@/features/posts/constants";

import { actorsLabel, KIND_META, NEEDS_ANSWER } from "../constants";
import type { Notification } from "../types";

/** Avatars de la notification (empilés si regroupée) avec la pastille du type. */
function Faces({ notification }: { notification: Notification }) {
    const { Icon, color } = KIND_META[notification.kind];
    const faces = notification.actors.slice(0, notification.actors_count > 1 ? 2 : 1);
    return (
        <span className="relative inline-flex shrink-0">
            {faces.length === 0 ? (
                <span aria-hidden="true" className="inline-flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <Bell className="size-5" />
                </span>
            ) : faces.length === 1 ? (
                <ProfileAvatar name={faces[0].display_name} src={faces[0].avatar} className="size-11" />
            ) : (
                <span className="relative block size-11">
                    <ProfileAvatar name={faces[1].display_name} src={faces[1].avatar} size="sm"
                        className="absolute right-0 top-0 ring-2 ring-white" />
                    <ProfileAvatar name={faces[0].display_name} src={faces[0].avatar} size="sm"
                        className="absolute bottom-0 left-0 ring-2 ring-white" />
                </span>
            )}
            <span aria-hidden="true"
                className={`absolute -bottom-1 -right-1 inline-flex size-5 items-center justify-center rounded-full text-white ring-2 ring-white ${color}`}>
                <Icon className="size-3" strokeWidth={2.5} />
            </span>
        </span>
    );
}

export function NotificationItem({ notification, onOpen, onToggleRead, onDelete }: {
    notification: Notification;
    onOpen: (notification: Notification) => void;
    onToggleRead: (notification: Notification) => void;
    onDelete: (notification: Notification) => void;
}) {
    const who = actorsLabel(notification.actors, notification.actors_count);
    const unread = !notification.is_read;
    const needsAnswer = unread && NEEDS_ANSWER.includes(notification.kind);
    const sentence = who ? `${who} ${notification.message}` : notification.message;

    return (
        <li className={`group relative flex gap-3 px-4 py-4 transition-colors sm:px-5 ${unread ? "bg-blue-50/50 hover:bg-blue-50" : "bg-white hover:bg-slate-50"}`}>
            {unread && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-blue-600" />}
            <Link href={notification.target_url} onClick={() => onOpen(notification)}
                aria-label={`${sentence}${notification.target_title ? ` : ${notification.target_title}` : ""}${unread ? " (non lue)" : ""}`}
                className="flex min-w-0 flex-1 gap-3.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
                <Faces notification={notification} />
                <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-snug text-slate-700">
                        {who && <strong className="font-semibold text-slate-900">{who}</strong>} {notification.message}
                        {notification.target_title && (
                            <> {" "}<span className="font-semibold text-slate-900">« {notification.target_title} »</span></>
                        )}
                    </span>
                    {notification.snippet && (
                        <span className="mt-2 flex gap-1.5 rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-[13px] text-slate-600">
                            <CornerDownRight className="mt-0.5 size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            <span className="line-clamp-2">{notification.snippet}</span>
                        </span>
                    )}
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <time dateTime={notification.last_at} className={unread ? "font-semibold text-blue-700" : ""}>
                            {timeAgo(notification.last_at)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{notification.kind_label}</span>
                    </span>
                </span>
            </Link>
            <div className="flex shrink-0 flex-col items-end justify-between gap-2">
                {needsAnswer ? (
                    <Link href={notification.target_url} onClick={() => onOpen(notification)} tabIndex={-1}
                        className="rounded-full bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-800">
                        Répondre
                    </Link>
                ) : unread ? (
                    <span className="mt-1.5 size-2.5 rounded-full bg-blue-600" aria-hidden="true" />
                ) : <span />}
                <span className="flex gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <button type="button" onClick={() => onToggleRead(notification)}
                        aria-label={unread ? "Marquer comme lue" : "Marquer comme non lue"}
                        title={unread ? "Marquer comme lue" : "Marquer comme non lue"}
                        className="inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-white hover:text-blue-700 hover:shadow-sm">
                        {unread ? <Check className="size-4" /> : <RotateCcw className="size-4" />}
                    </button>
                    <button type="button" onClick={() => onDelete(notification)} aria-label="Supprimer la notification"
                        title="Supprimer"
                        className="inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-white hover:text-rose-600 hover:shadow-sm">
                        <Trash2 className="size-4" />
                    </button>
                </span>
            </div>
        </li>
    );
}
