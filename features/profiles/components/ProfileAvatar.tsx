import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

import { initials } from "../constants";

const SIZES = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-16 text-lg", xl: "size-20 text-xl" } as const;

/**
 * Photo du membre, ou ses initiales sur fond coloré (Avatar de shadcn) : si la photo
 * ne se charge pas (fichier supprimé, média indisponible), les initiales prennent le relais.
 */
export function ProfileAvatar({ name, src, size = "md", className = "" }: {
    name: string;
    src?: string | null;
    size?: keyof typeof SIZES;
    className?: string;
}) {
    return (
        <Avatar className={cn(SIZES[size], src ? "bg-slate-100" : "", className)}>
            {src && <AvatarImage src={src} alt={`Photo de ${name}`} />}
            {/* Avec photo, les initiales n'apparaissent qu'en cas d'échec (pas de flash pendant le chargement). */}
            <AvatarFallback delay={src ? 600 : undefined} aria-hidden="true"
                className="bg-gradient-to-br from-blue-700 to-indigo-600 font-display font-bold text-white">
                {initials(name)}
            </AvatarFallback>
        </Avatar>
    );
}
