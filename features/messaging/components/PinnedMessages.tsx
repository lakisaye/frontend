"use client";

import { useQuery } from "@tanstack/react-query";
import { Pin, X } from "lucide-react";

import { getErrorMessage } from "@/lib/api/errors";

import { pinsQuery } from "../queries";
import { clock, dayLabel } from "../thread";
import type { Message } from "../types";
import { Attachments } from "./Attachments";
import { MessageText } from "./MessageText";

/** Panneau des messages épinglés, sous l'en-tête de la conversation. */
export function PinnedMessages({ conversationId, onUnpin, onClose }: { conversationId: string; onUnpin?: (message: Message) => void; onClose: () => void }) {
    const { data, error, isPending } = useQuery(pinsQuery(conversationId));
    const pins = data ?? [];
    return (
        <section aria-label="Messages épinglés" className="max-h-[45%] shrink-0 overflow-y-auto border-b border-slate-200 bg-slate-50 p-4 max-sm:p-3">
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-bold text-slate-900"><Pin className="size-3.5 text-amber-600" aria-hidden="true" /> Messages épinglés{data && ` (${pins.length})`}</h2>
                <button type="button" onClick={onClose} aria-label="Fermer les messages épinglés" className="touch-target rounded p-1 text-slate-500 hover:bg-slate-200/70"><X className="size-3.5" aria-hidden="true" /></button>
            </div>
            {error && !data ? <p role="alert" className="mt-2 text-xs text-slate-600">{getErrorMessage(error)}</p>
                : pins.length === 0 ? <p className="mt-2 text-xs text-slate-500">{isPending ? "Chargement…" : `Aucun message épinglé.${onUnpin ? " Utilisez le menu « … » d'un message pour l'épingler." : ""}`}</p> : (
                    <ul className="mt-2.5 space-y-2">
                        {pins.map((message) => (
                            <li key={message.id} className="rounded-lg border border-slate-200 bg-white p-2.5">
                                <p className="flex items-center justify-between gap-2 text-xs">
                                    <span className="min-w-0 truncate"><strong className="text-slate-900">{message.author.display_name}</strong> <span className="text-slate-500">· {dayLabel(message.created_at)}, {clock(message.created_at)}</span></span>
                                    {onUnpin && <button type="button" onClick={() => onUnpin(message)} className="shrink-0 font-semibold text-blue-700 hover:underline">Désépingler</button>}
                                </p>
                                {message.status === "blocked" ? <p className="mt-0.5 text-sm text-slate-500 italic">Message d&apos;un membre bloqué</p> : (
                                    <>
                                        {message.content && <MessageText text={message.content} mentions={message.mentions} />}
                                        {message.attachments.length > 0 && <Attachments items={message.attachments} compact />}
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
        </section>
    );
}
