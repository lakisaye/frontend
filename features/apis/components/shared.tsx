"use client";

import { Building2, Compass, FlaskConical, FolderHeart, LayoutDashboard, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { monogram, toneClass } from "../constants";
import type { ApiTone } from "../types";

export type ApisSection = "explore" | "collections" | "mine" | "providers" | "playground" | "publish" | "details";

const NAV: { id: ApisSection; label: string; href: string; Icon: typeof Compass }[] = [
    { id: "explore", label: "Explorer les API", href: "/explore", Icon: Compass },
    { id: "collections", label: "Mes collections", href: "/explore/collections", Icon: FolderHeart },
    { id: "mine", label: "Mes API", href: "/explore/my-apis", Icon: LayoutDashboard },
    { id: "providers", label: "Fournisseurs", href: "/explore/providers", Icon: Building2 },
    { id: "playground", label: "Playground", href: "/explore/playground", Icon: FlaskConical },
];

/** Barre secondaire du catalogue d'API (mise en page de la maquette). */
export function ApisShell({ active, children }: { active: ApisSection; children: ReactNode }) {
    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900">
            <div className="border-b border-slate-200 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-4 py-2 sm:flex-wrap sm:gap-3 sm:px-6 sm:py-2.5 lg:px-8">
                    <nav aria-label="Navigation du catalogue d'API" className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto sm:flex-initial">
                        {NAV.map(({ id, label, href, Icon }) => {
                            const on = active === id || (active === "details" && id === "explore");
                            return (
                                <Link key={id} href={href} aria-current={on ? "page" : undefined}
                                    className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-0 ${on ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                    <Icon className="size-3.5" aria-hidden="true" />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                    <Link href="/explore/publish" aria-label="Publier une API"
                        className={`inline-flex size-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-semibold text-white transition-colors sm:size-auto sm:px-3.5 sm:py-1.5 ${active === "publish" ? "bg-blue-800" : "bg-blue-700 hover:bg-blue-800"}`}>
                        <Plus className="size-4 sm:size-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Publier une API</span>
                    </Link>
                </div>
            </div>
            <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">{children}</div>
        </div>
    );
}

const MONO_SIZES = { sm: "size-9 rounded-lg text-xs", md: "size-11 rounded-lg text-sm", lg: "size-14 rounded-xl text-lg" } as const;

export function ApiMonogram({ name, tone, size = "md" }: { name: string; tone: ApiTone | string; size?: keyof typeof MONO_SIZES }) {
    return (
        <span aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center border font-display font-bold ${MONO_SIZES[size]} ${toneClass(tone)}`}>
            {monogram(name)}
        </span>
    );
}

/** Renvoie vers la connexion (puis la page courante) si personne n'est connecté. */
export function useLoginGuard() {
    const router = useRouter();
    const pathname = usePathname();
    const { status } = useSession();
    return () => {
        if (status === "authenticated") return false;
        router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`);
        return true;
    };
}

export function Stars({ value, size = "size-3.5" }: { value: number; size?: string }) {
    return (
        <span className="inline-flex items-center gap-0.5" aria-label={`${value} sur 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
                <svg key={n} viewBox="0 0 24 24" aria-hidden="true"
                    className={`${size} ${n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}>
                    <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" />
                </svg>
            ))}
        </span>
    );
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
    return (
        <div className="flex flex-col items-center surface px-6 py-12 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">{icon}</span>
            <p className="mt-3 font-display text-sm font-semibold text-slate-900">{title}</p>
            {children && <div className="mt-1 max-w-md text-sm text-slate-500">{children}</div>}
        </div>
    );
}
