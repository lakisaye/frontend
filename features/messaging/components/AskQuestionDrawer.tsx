"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";

import { Drawer } from "@/components/forms/Drawer";
import { toast } from "@/components/ui/toast";
import { QuestionComposer } from "@/features/qa/components/QuestionComposer";
import type { QuestionInput } from "@/features/qa/types";

import type { ConversationDetail, Message } from "../types";

/**
 * Transformer un message en question, dans les Q&R du collectif du salon ou publiquement.
 * Le message d'un autre membre ne quitte jamais son collectif : pas de reprise si les questions y sont publiques.
 */
export function AskQuestionDrawer({ message, channel, onAsk, onClose }: {
    message: Message;
    channel: ConversationDetail["channel"];
    onAsk: (data: QuestionInput) => Promise<void>;
    onClose: () => void;
}) {
    const open = channel?.collective.has_public_questions ?? false;
    const [inside, setInside] = useState(Boolean(channel));
    const places = [{ value: true, label: channel?.collective.name ?? "", hint: "Questions du collectif" }, { value: false, label: "Espace public", hint: "Questions de toute la communauté" }];
    return (
        <Drawer open size="lg" icon={CircleHelp} title="Transformer en question" onClose={onClose}
            description={message.is_mine ? "Relisez le texte avant de publier." : `D'après le message de ${message.author.display_name}, publié sous votre nom.`}>
            {channel && message.is_mine && (
                <fieldset className="mb-4">
                    <legend className="text-xs font-semibold text-slate-700">Où publier la question ?</legend>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {places.map((place) => (
                            <button key={place.label} type="button" onClick={() => setInside(place.value)} aria-pressed={inside === place.value}
                                className={`min-w-0 rounded-lg border px-3 py-2 text-left text-xs ${inside === place.value ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                                <span className="block truncate font-semibold">{place.label}</span>{place.hint}
                            </button>
                        ))}
                    </div>
                </fieldset>
            )}
            {(!inside || open) && <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">Cette question sera visible de tous : retirez ce qui doit rester privé.</p>}
            {channel && inside && !open && <p className="mb-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">Seuls les membres de {channel.collective.name} verront cette question.</p>}
            <QuestionComposer initialBody={message.content} onCancel={onClose}
                publish={async (data) => {
                    await onAsk(inside && channel ? { ...data, collective: channel.collective.slug } : data);
                    toast.add({ title: "Question publiée", type: "success" });
                    onClose();
                }} />
        </Drawer>
    );
}
