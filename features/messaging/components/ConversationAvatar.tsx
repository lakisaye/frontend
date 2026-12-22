import { Users } from "lucide-react";

import { ProfileAvatar } from "@/features/profiles";

import type { Conversation, GroupTone } from "../types";

export const TONES: { id: GroupTone; label: string; className: string }[] = [
    { id: "blue", label: "Bleu", className: "bg-blue-600" },
    { id: "orange", label: "Orange", className: "bg-orange-600" },
    { id: "emerald", label: "Vert", className: "bg-emerald-600" },
    { id: "slate", label: "Gris", className: "bg-slate-700" },
    { id: "indigo", label: "Indigo", className: "bg-indigo-600" },
];
const SIZES = { sm: "size-8 [&_svg]:size-4", md: "size-10 [&_svg]:size-4.5", lg: "size-16 [&_svg]:size-7" } as const;

/** Nom d'une conversation : celui du groupe, ou celui de la personne. */
export function titleOf(conversation: Conversation): string {
    if (conversation.kind === "group") return conversation.name;
    return conversation.other?.display_name ?? "Compte supprimé";
}

export function GroupIcon({ tone, size = "md" }: { tone: GroupTone; size?: keyof typeof SIZES }) {
    return (
        <span className={`flex shrink-0 items-center justify-center rounded-full text-white ${TONES.find((t) => t.id === tone)?.className} ${SIZES[size]}`}>
            <Users aria-hidden="true" />
        </span>
    );
}

export function ConversationAvatar({ conversation, size = "md" }: { conversation: Conversation; size?: keyof typeof SIZES }) {
    if (conversation.kind === "group") return <GroupIcon tone={conversation.tone} size={size} />;
    return <ProfileAvatar name={titleOf(conversation)} src={conversation.other?.avatar} size={size} />;
}
