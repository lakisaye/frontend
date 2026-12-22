import { Users } from "lucide-react";

import { ProfileAvatar } from "@/features/profiles";

import type { Conversation, ConversationDetail, GroupTone } from "../types";
import { ChannelIcon } from "./ChannelIcon";

export const TONES: { id: GroupTone; label: string; className: string }[] = [
    { id: "blue", label: "Bleu", className: "bg-blue-600" },
    { id: "orange", label: "Orange", className: "bg-orange-600" },
    { id: "emerald", label: "Vert", className: "bg-emerald-600" },
    { id: "slate", label: "Gris", className: "bg-slate-700" },
    { id: "indigo", label: "Indigo", className: "bg-indigo-600" },
];
const SIZES = { sm: "size-8 [&_svg]:size-4", md: "size-10 [&_svg]:size-4.5", lg: "size-16 [&_svg]:size-7" } as const;

/** Nom d'une conversation : celui du groupe ou du salon, ou celui de la personne. */
export function titleOf(conversation: Conversation): string {
    if (conversation.kind !== "direct") return conversation.name;
    return conversation.other?.display_name ?? "Compte supprimé";
}

export function GroupIcon({ tone, size = "md" }: { tone: GroupTone; size?: keyof typeof SIZES }) {
    return (
        <span className={`flex shrink-0 items-center justify-center rounded-full text-white ${TONES.find((t) => t.id === tone)?.className} ${SIZES[size]}`}>
            <Users aria-hidden="true" />
        </span>
    );
}

export function ConversationAvatar({ conversation, size = "md" }: { conversation: Conversation | ConversationDetail; size?: keyof typeof SIZES }) {
    if ("channel" in conversation && conversation.channel) {
        return (
            <span className={`flex shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ${SIZES[size]}`}>
                <ChannelIcon announcement={conversation.channel.is_announcement} />
            </span>
        );
    }
    if (conversation.kind === "group") return <GroupIcon tone={conversation.tone} size={size} />;
    return <ProfileAvatar name={titleOf(conversation)} src={conversation.other?.avatar} size={size} />;
}
