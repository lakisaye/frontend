import { Megaphone, MessagesSquare } from "lucide-react";

/** Icône d'un salon : discussion ou annonces. */
export function ChannelIcon({ announcement, className }: { announcement: boolean; className?: string }) {
    const Icon = announcement ? Megaphone : MessagesSquare;
    return <Icon className={className} aria-hidden="true" />;
}
