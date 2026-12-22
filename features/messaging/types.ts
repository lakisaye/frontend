import type { Schemas } from "@/lib/api/types";

export type Conversation = Schemas["Conversation"];
export type ConversationDetail = Schemas["ConversationDetail"];
export type Correspondent = Schemas["Correspondent"];
export type Message = Schemas["Message"];
export type MessageChanges = Schemas["MessageChanges"];
export type MessagePreview = Schemas["MessagePreview"];
export type Unread = Schemas["Unread"];

/** Message écrit ici mais pas encore confirmé par le serveur. */
export interface PendingMessage {
    key: string;
    content: string;
    replyTo: Message | null;
    /** Raison de l'échec ; absent pendant l'envoi. */
    error?: string;
}
