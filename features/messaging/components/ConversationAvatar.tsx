import { Briefcase, FileUser, FolderKanban, Users } from "lucide-react";

import { ProfileAvatar } from "@/features/profiles";

import type { Conversation, ConversationDetail, GroupTone, LinkedKind } from "../types";
import { ChannelIcon } from "./ChannelIcon";

export const TONES: { id: GroupTone; label: string; className: string }[] = [
    { id: "blue", label: "Bleu", className: "bg-blue-600" },
    { id: "orange", label: "Orange", className: "bg-orange-600" },
    { id: "emerald", label: "Vert", className: "bg-emerald-600" },
    { id: "slate", label: "Gris", className: "bg-slate-700" },
    { id: "indigo", label: "Indigo", className: "bg-indigo-600" },
];
const SIZES = { sm: "size-8 [&_svg]:size-4", md: "size-10 [&_svg]:size-4.5", lg: "size-16 [&_svg]:size-7" } as const;

/** Ce à quoi une discussion est liée : pictogramme, sous-titre, lecteurs et lien vers la page. */
export const LINKED: Record<LinkedKind, { icon: typeof Users; label: string; readers: string; page: string }> = {
    project: { icon: FolderKanban, label: "Équipe du projet", readers: "Seule l'équipe du projet peut lire cette discussion.", page: "Voir le projet" },
    mission: { icon: Briefcase, label: "Mission", readers: "Seuls le publieur et les personnes retenues pour la mission peuvent lire cette discussion.", page: "Voir la mission" },
    application: { icon: FileUser, label: "Candidature", readers: "Seuls le candidat et les recruteurs de l'organisation peuvent lire cette discussion.", page: "Voir la candidature" },
};

/** Nom d'une conversation : celui du groupe, du salon ou de l'objet lié, ou celui de la personne. */
export function titleOf(conversation: Conversation): string {
    if (conversation.linked) return conversation.linked.title;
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
    if (conversation.linked) {
        const Icon = LINKED[conversation.linked.kind].icon;
        return (
            <span className={`flex shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ${SIZES[size]}`}>
                <Icon aria-hidden="true" />
            </span>
        );
    }
    if (conversation.kind === "group") return <GroupIcon tone={conversation.tone} size={size} />;
    return <ProfileAvatar name={titleOf(conversation)} src={conversation.other?.avatar} size={size} />;
}
