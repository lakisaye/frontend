import { initials } from "../constants";

const SIZES = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-16 text-lg", xl: "size-20 text-xl" } as const;

/** Photo du membre, ou ses initiales sur fond coloré. */
export function ProfileAvatar({ name, src, size = "md", className = "" }: {
    name: string;
    src?: string | null;
    size?: keyof typeof SIZES;
    className?: string;
}) {
    if (src) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- image servie par le backend (media)
            <img src={src} alt={`Photo de ${name}`} className={`${SIZES[size]} shrink-0 rounded-full object-cover ${className}`} />
        );
    }
    return (
        <span aria-hidden="true"
            className={`${SIZES[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-700 to-indigo-600 font-display font-bold text-white ${className}`}>
            {initials(name)}
        </span>
    );
}
