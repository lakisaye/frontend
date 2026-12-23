import type { Schemas } from "@/lib/api/types";

export type Conversation = Schemas["Conversation"];
export type ConversationDetail = Schemas["ConversationDetail"];
export type Correspondent = Schemas["Correspondent"];
export type Message = Schemas["Message"];
export type MessageChanges = Schemas["MessageChanges"];
export type MessagePreview = Schemas["MessagePreview"];
export type Unread = Schemas["Unread"];
export type GroupMember = Schemas["GroupMember"];
export type LinkedSubject = Schemas["LinkedSubject"];
export type LinkedKind = Schemas["LinkedKindEnum"];
export type GroupTone = Schemas["GroupToneEnum"];
export type MessageAttachment = Schemas["MessageAttachment"];
export type CollectiveChannels = Schemas["CollectiveChannels"];
export type ChannelLayout = Schemas["ChannelLayoutRequest"];
export type Channel = Schemas["Channel"];
export interface ChannelInput { name: string; topic: string; is_announcement: boolean; category: string | null }
export interface GroupInput { name: string; tone: GroupTone }

/** Message écrit ici mais pas encore confirmé par le serveur. */
export interface PendingMessage {
    key: string;
    content: string;
    replyTo: Message | null;
    files: File[];
    /** Raison de l'échec ; absent pendant l'envoi. */
    error?: string;
}
