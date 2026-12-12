import { monogram } from "../constants";

const SIZES = {
    sm: "size-8 rounded-md text-[11px]",
    md: "size-11 rounded-lg text-sm",
    lg: "size-16 rounded-xl text-xl",
    xl: "size-24 rounded-2xl text-3xl",
} as const;

/** Logo carré de l'organisation, ou son monogramme (style des fournisseurs de la maquette). */
export function OrganizationLogo({ name, src, size = "md", className = "" }: {
    name: string;
    src?: string | null;
    size?: keyof typeof SIZES;
    className?: string;
}) {
    if (src) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- image servie par le backend (media)
            <img src={src} alt={`Logo de ${name}`}
                className={`${SIZES[size]} shrink-0 border border-slate-200 bg-white object-cover ${className}`} />
        );
    }
    return (
        <span aria-hidden="true"
            className={`${SIZES[size]} inline-flex shrink-0 items-center justify-center border border-blue-200 bg-blue-50 font-display font-bold text-blue-700 ${className}`}>
            {monogram(name)}
        </span>
    );
}
