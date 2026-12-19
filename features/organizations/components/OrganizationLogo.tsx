import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

import { monogram } from "../constants";

const SIZES = {
    sm: "size-8 rounded-md text-[11px]",
    md: "size-11 rounded-lg text-sm",
    lg: "size-16 rounded-xl text-xl",
    xl: "size-24 rounded-2xl text-3xl",
} as const;

/**
 * Logo carré de l'organisation, ou son monogramme (style des fournisseurs de la maquette),
 * sur l'Avatar de shadcn : le monogramme prend le relais si le logo ne se charge pas.
 */
export function OrganizationLogo({ name, src, size = "md", className = "" }: {
    name: string;
    src?: string | null;
    size?: keyof typeof SIZES;
    className?: string;
}) {
    return (
        <Avatar className={cn(SIZES[size], "border", src ? "border-slate-200 bg-white" : "border-blue-200", className)}>
            {src && <AvatarImage src={src} alt={`Logo de ${name}`} />}
            <AvatarFallback delay={src ? 600 : undefined} aria-hidden="true"
                className="bg-blue-50 font-display font-bold text-blue-700">
                {monogram(name)}
            </AvatarFallback>
        </Avatar>
    );
}
