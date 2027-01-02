import type {
    ApiAuthMethod, ApiCategory, ApiDataFormat, ApiPricing, ApiProtocol, ApiRelation, ApiSort, ApiStatus, ApiTone,
    ApiTopic, HttpMethod,
} from "./types";

export const API_CATEGORIES: { id: ApiCategory; label: string; hint: string }[] = [
    { id: "ai", label: "Intelligence artificielle", hint: "LLM, vision, OCR & NLP multilingue" },
    { id: "payment", label: "Paiement & finance", hint: "Mobile Money, cartes, KYC & facturation" },
    { id: "communication", label: "Communication", hint: "SMS, USSD, e-mail & messagerie" },
    { id: "geo", label: "Géolocalisation & cartes", hint: "Adresses, itinéraires & géocodage" },
    { id: "data", label: "Données & analytique", hint: "Open data, statistiques & BI" },
    { id: "auth", label: "Authentification", hint: "OAuth, OIDC, MFA & identité" },
    { id: "commerce", label: "E-commerce", hint: "Catalogues, paniers & livraisons" },
    { id: "education", label: "Éducation", hint: "Cours, examens & plateformes" },
    { id: "health", label: "Santé", hint: "Dossiers, rendez-vous & pharmacies" },
    { id: "devtools", label: "Outils développeur", hint: "CI, monitoring & utilitaires" },
    { id: "social", label: "Réseaux sociaux", hint: "Partage, profils & communautés" },
    { id: "cloud", label: "Cloud & infrastructure", hint: "Stockage, calcul & réseau" },
];

export const PROTOCOLS: { id: ApiProtocol; label: string }[] = [
    { id: "rest", label: "REST" }, { id: "graphql", label: "GraphQL" }, { id: "soap", label: "SOAP" },
];

export const AUTH_METHODS: { id: ApiAuthMethod; label: string }[] = [
    { id: "api_key", label: "Clé d'API" }, { id: "bearer", label: "Bearer JWT" }, { id: "oauth2", label: "OAuth 2.0" },
    { id: "hmac", label: "HMAC" }, { id: "basic", label: "Basic / mTLS" }, { id: "none", label: "Aucune" },
];

export const PRICINGS: { id: ApiPricing; label: string; className: string }[] = [
    { id: "free", label: "Gratuite", className: "text-emerald-700" },
    { id: "freemium", label: "Freemium", className: "text-blue-700" },
    { id: "paid", label: "Payante", className: "text-amber-700" },
];

export const DATA_FORMATS: { id: ApiDataFormat; label: string }[] = [
    { id: "json", label: "JSON" }, { id: "xml", label: "XML" }, { id: "graphql", label: "GraphQL JSON" },
];

export const API_STATUSES: { id: ApiStatus; label: string; className: string }[] = [
    { id: "draft", label: "Brouillon", className: "bg-slate-100 text-slate-700" },
    { id: "active", label: "Publiée", className: "bg-emerald-50 text-emerald-700" },
    { id: "archived", label: "Archivée", className: "bg-amber-50 text-amber-800" },
];

export const SORTS: { id: ApiSort; label: string }[] = [
    { id: "recent", label: "Date de publication" },
    { id: "popular", label: "Popularité" },
    { id: "rating", label: "Meilleure note" },
    { id: "name", label: "Nom (A → Z)" },
];

export const TOPICS: { id: ApiTopic; label: string }[] = [
    { id: "integration", label: "Intégration" }, { id: "auth", label: "Authentification" },
    { id: "performance", label: "Performance" }, { id: "suggestion", label: "Suggestion" },
];

export const RELATIONS: { id: ApiRelation; label: string }[] = [
    { id: "uses", label: "Utilise" }, { id: "exposes", label: "Expose" },
];

export const HTTP_METHODS: HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];

export const METHOD_BADGE: Record<HttpMethod, string> = {
    GET: "border-blue-200 bg-blue-50 text-blue-700",
    POST: "border-emerald-200 bg-emerald-50 text-emerald-700",
    PUT: "border-amber-200 bg-amber-50 text-amber-700",
    PATCH: "border-violet-200 bg-violet-50 text-violet-700",
    DELETE: "border-rose-200 bg-rose-50 text-rose-700",
};

/** Monogramme : couleurs de la maquette. */
export const TONES: { id: ApiTone; label: string; className: string; swatch: string }[] = [
    { id: "blue", label: "Bleu", className: "border-blue-200 bg-blue-50 text-blue-700", swatch: "bg-blue-600" },
    { id: "orange", label: "Orange", className: "border-orange-200 bg-orange-50 text-orange-700", swatch: "bg-orange-500" },
    { id: "emerald", label: "Vert", className: "border-emerald-200 bg-emerald-50 text-emerald-700", swatch: "bg-emerald-600" },
    { id: "indigo", label: "Indigo", className: "border-indigo-200 bg-indigo-50 text-indigo-700", swatch: "bg-indigo-600" },
    { id: "rose", label: "Rose", className: "border-rose-200 bg-rose-50 text-rose-700", swatch: "bg-rose-600" },
    { id: "slate", label: "Ardoise", className: "border-slate-200 bg-slate-100 text-slate-800", swatch: "bg-slate-700" },
];

export const toneClass = (tone: ApiTone | string) => TONES.find((t) => t.id === tone)?.className ?? TONES[0].className;
export const pricingClass = (pricing: ApiPricing | string) => PRICINGS.find((p) => p.id === pricing)?.className ?? "";
/** Une API archivée se lit, mais ses gestionnaires ne la modifient plus. */
export const canEdit = ({ can_manage, status }: { can_manage: boolean; status: ApiStatus }) => can_manage && status !== "archived";
export const statusMeta = (status: ApiStatus | string) => API_STATUSES.find((s) => s.id === status) ?? API_STATUSES[0];

export const MAX_TECHNOLOGIES = 8;
export const MAX_LIST_ITEMS = 8;

export const apiHref = (slug: string) => `/apis/${slug}`;

/** « KP » pour « Kongo Pay », « GE » pour « Geo ». */
export function monogram(name: string): string {
    const words = name.trim().split(/[\s\-_.]+/).filter(Boolean);
    if (words.length === 0) return "API";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
}

/** Note sur 5 : « 4,5 », ou « — » sans avis. */
export function formatRating(rating: number | null | undefined): string {
    return rating == null ? "—" : rating.toFixed(1).replace(".", ",");
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`) {
    return `${count} ${count > 1 ? pluralForm : singular}`;
}

/** Lignes non vides d'une zone de texte (une fonctionnalité, un cas d'usage par ligne). */
export function linesOf(text: string, limit = MAX_LIST_ITEMS): string[] {
    return text.split("\n").map((line) => line.trim()).filter(Boolean).slice(0, limit);
}

/** Exemple d'appel cURL d'un endpoint. */
export function curlExample(baseUrl: string, method: HttpMethod, path: string, body = ""): string {
    const url = `${baseUrl.replace(/\/+$/, "")}${path}`;
    const lines = [`curl -X ${method} "${url}"`, `  -H "Authorization: Bearer <VOTRE_CLE>"`];
    if (body.trim() && method !== "GET") lines.push(`  -H "Content-Type: application/json"`, `  -d '${body.trim()}'`);
    return lines.join(" \\\n");
}
