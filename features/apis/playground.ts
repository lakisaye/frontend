/**
 * Playground : état du formulaire et conversions (sans React, testé à part).
 *
 * La clé d'API ne quitte jamais l'onglet : elle vit dans `sessionStorage` (survit au
 * rechargement, disparaît à la fermeture de l'onglet) et n'est envoyée qu'au proxy,
 * qui ne l'enregistre pas.
 */
import type {
    Api, ApiAuthMethod, Endpoint, HttpMethod, PlaygroundAuthLocation, PlaygroundAuthType, PlaygroundCall,
    PlaygroundInput, PlaygroundTarget,
} from "./types";

export interface KeyValue {
    id: string;
    key: string;
    value: string;
    enabled: boolean;
}

export interface PlaygroundAuth {
    type: PlaygroundAuthType;
    name: string;
    location: PlaygroundAuthLocation;
    value: string;
}

export interface PlaygroundDraft {
    target: PlaygroundTarget;
    method: HttpMethod;
    /** Chemin relatif à l'URL de base, éventuellement avec des `{paramètres}`. */
    path: string;
    pathParams: Record<string, string>;
    query: KeyValue[];
    headers: KeyValue[];
    body: string;
}

export const METHODS: HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];
export const WITH_BODY = new Set<HttpMethod>(["POST", "PUT", "PATCH", "DELETE"]);
export const MASK = "••••••";

let counter = 0;
export const kv = (key = "", value = "", enabled = true): KeyValue => ({ id: `kv-${++counter}`, key, value, enabled });

export function emptyDraft(api?: Pick<Api, "sandbox_url"> | null): PlaygroundDraft {
    return { target: api?.sandbox_url ? "sandbox" : "base", method: "GET", path: "/", pathParams: {}, query: [], headers: [], body: "" };
}

/** Noms des paramètres de chemin : `/users/{id}` ou `/users/:id`. */
export function pathTokens(path: string): string[] {
    const names: string[] = [];
    for (const match of path.matchAll(/\{([^/{}]+)\}|:([A-Za-z_]\w*)/g)) {
        const name = match[1] ?? match[2];
        if (!names.includes(name)) names.push(name);
    }
    return names;
}

/** Remplace les paramètres de chemin (valeurs encodées ; vides : laissés tels quels). */
export function fillPath(path: string, values: Record<string, string>): string {
    return path.replace(/\{([^/{}]+)\}|:([A-Za-z_]\w*)/g, (token, braced?: string, colon?: string) => {
        const value = values[braced ?? colon ?? ""]?.trim();
        return value ? encodeURIComponent(value) : token;
    });
}

/** Authentification proposée selon la méthode déclarée par l'API. */
export function defaultAuth(method: ApiAuthMethod | undefined): PlaygroundAuth {
    if (method === "api_key") return { type: "api_key", name: "X-API-Key", location: "header", value: "" };
    if (method === "bearer" || method === "oauth2") return { type: "bearer", name: "", location: "header", value: "" };
    return { type: "none", name: "", location: "header", value: "" };
}

/** HMAC et Basic/mTLS : non pris en charge par la première version du Playground. */
export const unsupportedAuth = (method: ApiAuthMethod | undefined) => method === "hmac" || method === "basic";

export function draftFromEndpoint(api: Pick<Api, "sandbox_url">, endpoint: Endpoint, target?: PlaygroundTarget): PlaygroundDraft {
    const method = (endpoint.method ?? "GET") as HttpMethod;
    const params = endpoint.parameters ?? [];
    const pathParams: Record<string, string> = {};
    for (const name of pathTokens(endpoint.path)) {
        pathParams[name] = params.find((p) => p.location === "path" && p.name === name)?.example ?? "";
    }
    const pick = (location: string) => params
        .filter((p) => p.location === location)
        .map((p) => kv(p.name, p.example ?? "", Boolean(p.required || p.example)));
    return {
        target: target ?? (api.sandbox_url ? "sandbox" : "base"),
        method,
        path: endpoint.path.split("?")[0] || "/",
        pathParams,
        query: pick("query"),
        headers: pick("header"),
        body: WITH_BODY.has(method) ? prettyJson(endpoint.request_example ?? "") : "",
    };
}

/** Recharge un appel de l'historique (les valeurs masquées sont à ressaisir). */
export function draftFromCall(call: PlaygroundCall): PlaygroundDraft {
    return {
        target: call.target ?? "base",
        method: call.method as HttpMethod,
        path: call.path,
        pathParams: {},
        query: call.query.map((p) => kv(p.key, p.value === MASK ? "" : p.value)),
        headers: call.headers.map((h) => kv(h.key, h.value === MASK ? "" : h.value)),
        body: call.body,
    };
}

const active = (items: KeyValue[]) => items.filter((item) => item.enabled && item.key.trim());

export function toRequest(draft: PlaygroundDraft, auth: PlaygroundAuth): PlaygroundInput {
    return {
        target: draft.target,
        method: draft.method,
        path: fillPath(draft.path.trim() || "/", draft.pathParams),
        query: active(draft.query).map(({ key, value }) => ({ key: key.trim(), value })),
        headers: active(draft.headers).map(({ key, value }) => ({ key: key.trim(), value })),
        auth: auth.type === "none" || !auth.value.trim() ? { type: "none", name: "", location: "header", value: "" } : { ...auth, value: auth.value.trim() },
        body: WITH_BODY.has(draft.method) ? draft.body : "",
    };
}

/** URL affichée sous la barre de requête (clé d'API masquée). */
export function resolvedUrl(base: string, draft: PlaygroundDraft, auth: PlaygroundAuth): string {
    const path = fillPath(draft.path.trim() || "/", draft.pathParams);
    const search = new URLSearchParams(active(draft.query).map(({ key, value }) => [key.trim(), value]));
    if (auth.type === "api_key" && auth.location === "query" && auth.value.trim()) search.append(auth.name || "api_key", MASK);
    const query = search.toString().replaceAll(encodeURIComponent(MASK), MASK);
    return `${base.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}${query ? `?${query}` : ""}`;
}

export function prettyJson(text: string): string {
    if (!text.trim()) return "";
    try {
        return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
        return text;
    }
}

export const isJson = (text: string | null | undefined) => {
    if (!text?.trim()) return false;
    try { JSON.parse(text); return true; } catch { return false; }
};

export function formatBytes(size: number): string {
    if (size < 1024) return `${size} o`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1).replace(".", ",")} Ko`;
    return `${(size / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

export function statusTone(code: number | null | undefined): string {
    if (!code) return "border-rose-200 bg-rose-50 text-rose-700";
    if (code < 300) return "border-emerald-200 bg-emerald-50 text-emerald-700";
    if (code < 400) return "border-blue-200 bg-blue-50 text-blue-700";
    if (code < 500) return "border-amber-200 bg-amber-50 text-amber-700";
    return "border-rose-200 bg-rose-50 text-rose-700";
}

// --- Clé de l'onglet ---------------------------------------------------------------------

const keyFor = (slug: string) => `lakisaye.playground.auth.${slug}`;

export function loadAuth(slug: string, fallback: PlaygroundAuth): PlaygroundAuth {
    if (typeof window === "undefined") return fallback;
    try {
        const raw = window.sessionStorage.getItem(keyFor(slug));
        return raw ? { ...fallback, ...(JSON.parse(raw) as Partial<PlaygroundAuth>) } : fallback;
    } catch {
        return fallback;
    }
}

export function saveAuth(slug: string, auth: PlaygroundAuth): void {
    try {
        if (auth.type === "none" && !auth.value) window.sessionStorage.removeItem(keyFor(slug));
        else window.sessionStorage.setItem(keyFor(slug), JSON.stringify(auth));
    } catch {
        // Stockage indisponible (navigation privée stricte) : la clé reste en mémoire.
    }
}
