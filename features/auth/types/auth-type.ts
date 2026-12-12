/**
 * Contrat des réponses allauth headless (client « browser »).
 * Ces endpoints ne font pas partie du schéma OpenAPI de l'app : types écrits à la main,
 * d'après https://docs.allauth.org/en/latest/headless/openapi-specification/
 */

export interface AuthUser {
    id: string;
    username: string;
    email: string;
    display: string;
    has_usable_password: boolean;
}

export interface AuthFlow {
    id: "login" | "signup" | "verify_email" | "password_reset_by_code" | "reauthenticate" | string;
    is_pending?: boolean;
}

export interface AllauthErrorItem {
    message: string;
    code: string;
    param?: string;
}

export interface AllauthResponse {
    status: number;
    data?: {
        user?: AuthUser;
        flows?: AuthFlow[];
    };
    meta?: {
        is_authenticated?: boolean;
    };
    errors?: AllauthErrorItem[];
}

/** Vrai si allauth attend encore l'étape `flowId` (ex. "verify_email"). */
export function isFlowPending(body: AllauthResponse | null | undefined, flowId: AuthFlow["id"]): boolean {
    return Boolean(body?.data?.flows?.some((flow) => flow.id === flowId && flow.is_pending));
}
