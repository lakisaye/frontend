/** Routes accessibles sans être connecté. Tout le reste exige une session. */
export const PUBLIC_ROUTES = [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/verify-2fa",
    "/auth/callback",
    "/terms",
    "/privacy",
    "/technologies",
    "/organizations",
    "/members",
    "/community",
    "/projects",
    "/explore",
    "/apis",
    "/opportunites/emplois",
    "/opportunites/missions",
];

/** Exceptions privées à l'intérieur des routes publiques. */
export const PRIVATE_ROUTES = [
    "/organizations/new", "/explore/publish", "/explore/my-apis", "/explore/collections", "/explore/playground",
    "/opportunites/emplois/nouvelle", "/opportunites/missions/nouvelle",
];

/** Pages de modification (« …/modifier ») et de gestion : toujours privées, même sous une route publique. */
export const PRIVATE_SUFFIXES = ["/modifier", "/gestion"];

export const LOGIN_ROUTE = "/login";
export const DEFAULT_AUTHENTICATED_ROUTE = "/home";

/** Préfixes publics dont la racine reste privée : /profile/ada est public, /profile (mon profil) non. */
export const PUBLIC_PREFIXES = ["/profile/", "/posts/"];

export function isPublicRoute(pathname: string): boolean {
    if (PRIVATE_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) return false;
    if (PRIVATE_SUFFIXES.some((suffix) => pathname.endsWith(suffix))) return false;
    return (
        PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
        || PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix) && pathname.length > prefix.length)
    );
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
