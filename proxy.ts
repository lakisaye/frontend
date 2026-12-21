import { NextResponse, type NextRequest } from "next/server";

import { isPublicRoute, loginUrlFor } from "@/lib/auth/redirect";

/**
 * Protection optimiste des pages privées : sans cookie de session Django,
 * redirection immédiate vers /login (avant tout rendu).
 *
 * Ce n'est qu'un premier filtre : la validité réelle de la session est vérifiée
 * par le SessionProvider (appel à allauth), et chaque endpoint est protégé par
 * les permissions du backend.
 */
export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;

    if (isPublicRoute(pathname) || request.cookies.has("sessionid")) {
        return NextResponse.next();
    }

    return NextResponse.redirect(new URL(loginUrlFor(pathname + search), request.url));
}

export const config = {
    // Tout sauf les fichiers internes de Next, les images et les fichiers statiques (avec extension).
    // Ni les routes relayées vers Django (voir next.config.ts).
    matcher: ["/((?!_next/|api/|_allauth/|accounts/|csrf/|media/|.*\\.[\\w]+$).*)"],
};
