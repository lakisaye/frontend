/** Routes accessibles sans être connecté. Tout le reste exige une session. */
export const PUBLIC_ROUTES = [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/verify-2fa",
    "/onboarding",
    "/technologies",
];

export const LOGIN_ROUTE = "/login";
export const DEFAULT_AUTHENTICATED_ROUTE = "/home";

export function isPublicRoute(pathname: string): boolean {
    return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/**
 * N'accepte comme destination de retour qu'un chemin interne ("/profile"),
 * jamais une URL externe ("https://…", "//evil.com") : évite les redirections ouvertes.
 */
export function safeNextPath(next: string | null | undefined): string | null {
    if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
        return null;
    }
    return next;
}

export function loginUrlFor(pathname: string): string {
    if (!pathname || pathname === "/" || isPublicRoute(pathname)) return LOGIN_ROUTE;
    return `${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`;
}
