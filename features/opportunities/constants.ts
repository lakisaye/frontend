import type {
    ApplicationStage, ContractType, Currency, InterviewKind, ExperienceLevel, JobDomain, JobStatus, JobSummary, SalaryPeriod, WorkingTime, WorkMode,
} from "./types";

/** Libellés (mêmes valeurs que les choix du backend, apps/opportunities/models.py). */
export const CONTRACT_TYPES: { value: ContractType; label: string }[] = [
    { value: "cdi", label: "CDI" },
    { value: "cdd", label: "CDD" },
    { value: "internship", label: "Stage" },
    { value: "apprenticeship", label: "Alternance" },
    { value: "freelance", label: "Freelance" },
    { value: "consultant", label: "Consultant" },
    { value: "temporary", label: "Intérim" },
    { value: "other", label: "Autre" },
];

export const WORK_MODES: { value: WorkMode; label: string }[] = [
    { value: "remote", label: "Télétravail" },
    { value: "hybrid", label: "Hybride" },
    { value: "onsite", label: "Présentiel" },
];

export const WORKING_TIMES: { value: WorkingTime; label: string }[] = [
    { value: "full_time", label: "Temps plein" },
    { value: "part_time", label: "Temps partiel" },
];

export const DOMAINS: { value: JobDomain; label: string }[] = [
    { value: "software", label: "Ingénierie logicielle" },
    { value: "data", label: "Data & IA" },
    { value: "product", label: "Design & Produit" },
    { value: "cloud", label: "Infrastructure & Cloud" },
    { value: "security", label: "Cybersécurité" },
    { value: "marketing", label: "Marketing & Communication" },
    { value: "sales", label: "Commercial & Vente" },
    { value: "finance", label: "Finance & Comptabilité" },
    { value: "hr", label: "Ressources humaines" },
    { value: "operations", label: "Support & Opérations" },
    { value: "legal", label: "Juridique" },
    { value: "other", label: "Autre" },
];

export const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string }[] = [
    { value: "any", label: "Tous niveaux" },
    { value: "junior", label: "Junior (0–1 an)" },
    { value: "intermediate", label: "Intermédiaire (2–3 ans)" },
    { value: "senior", label: "Confirmé / Senior (4 ans et plus)" },
];

export const CURRENCIES: { value: Currency; label: string; symbol: string }[] = [
    { value: "XAF", label: "FCFA (XAF)", symbol: "FCFA" },
    { value: "EUR", label: "Euro (EUR)", symbol: "€" },
    { value: "USD", label: "Dollar (USD)", symbol: "$" },
];

export const SALARY_PERIODS: { value: SalaryPeriod; label: string }[] = [
    { value: "month", label: "par mois" },
    { value: "year", label: "par an" },
];

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
    draft: "Brouillon",
    published: "Publiée",
    closed: "Clôturée",
};

/** Limites des listes (identiques au backend, services.LIST_LIMITS). */
export const LIST_LIMITS = {
    responsibilities: 12, objectives: 8, daily_tasks: 8, benefits: 10, required_skills: 12,
    optional_skills: 12, languages: 6, certifications: 6, other_documents: 5, questions: 5,
} as const;

const amount = (value: number) => new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ");

/** « 800 000 – 1 200 000 FCFA / mois », « À partir de 2 000 € / mois », « À négocier »… */
export function formatSalary(job: Pick<JobSummary, "salary_min" | "salary_max" | "currency" | "salary_period" | "salary_negotiable">): string {
    const symbol = CURRENCIES.find((c) => c.value === job.currency)?.symbol ?? job.currency ?? "";
    const period = job.salary_period === "year" ? "/ an" : "/ mois";
    const { salary_min: min, salary_max: max } = job;
    let text = "";
    if (min && max) text = min === max ? `${amount(min)} ${symbol} ${period}` : `${amount(min)} – ${amount(max)} ${symbol} ${period}`;
    else if (min) text = `À partir de ${amount(min)} ${symbol} ${period}`;
    else if (max) text = `Jusqu'à ${amount(max)} ${symbol} ${period}`;
    if (!text) return job.salary_negotiable ? "À négocier" : "Selon profil";
    return job.salary_negotiable ? `${text} · négociable` : text;
}

/** « 12 janv. 2027 » ; vide si pas de date. */
export function formatDate(value: string | null | undefined): string {
    if (!value) return "";
    return new Date(value.length === 10 ? `${value}T00:00:00` : value)
        .toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

/** Compétences à afficher sur une carte : technologies du catalogue puis compétences libres. */
export function skillsOf(job: Pick<JobSummary, "technologies" | "required_skills">): string[] {
    return [...job.technologies.map((t) => t.name), ...job.required_skills];
}

// --- Phase 2 : candidatures ---

/** Étapes dans l'ordre du tableau de recrutement (libellés du backend). */
export const APPLICATION_STAGES: { value: ApplicationStage; label: string; column: string }[] = [
    { value: "received", label: "Reçue", column: "Reçues" },
    { value: "shortlisted", label: "Présélectionnée", column: "Présélectionnées" },
    { value: "test", label: "Test technique", column: "Test technique" },
    { value: "interview", label: "Entretien", column: "Entretien" },
    { value: "final", label: "Sélection finale", column: "Sélection finale" },
    { value: "rejected", label: "Non retenue", column: "Non retenues" },
];

export const STAGE_BADGE: Record<ApplicationStage, string> = {
    received: "border-slate-200 bg-slate-50 text-slate-700",
    shortlisted: "border-blue-200 bg-blue-50 text-blue-700",
    test: "border-indigo-200 bg-indigo-50 text-indigo-700",
    interview: "border-amber-200 bg-amber-50 text-amber-800",
    final: "border-emerald-200 bg-emerald-50 text-emerald-700",
    rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

export const INTERVIEW_KINDS: { value: InterviewKind; label: string }[] = [
    { value: "video", label: "Visioconférence" },
    { value: "onsite", label: "Présentiel" },
    { value: "phone", label: "Téléphonique" },
    { value: "live_test", label: "Test technique en direct" },
];

/** Limites des documents (identiques au backend). */
export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export const MAX_STORED_CVS = 5;
export const MAX_ATTACHMENTS = 3;

/** Vérification côté navigateur avant envoi (le serveur revérifie la signature du PDF). */
export function pdfProblem(file: File): string | null {
    if (!file.name.toLowerCase().endsWith(".pdf")) return "Seuls les fichiers PDF sont acceptés.";
    if (file.size === 0) return "Ce fichier est vide.";
    if (file.size > MAX_PDF_BYTES) return "Le fichier dépasse 5 Mo.";
    return null;
}

/** « 245 Ko », « 1,2 Mo ». */
export function formatSize(bytes: number): string {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
    return `${(bytes / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}

/** « mar. 22 déc. 2026 à 10:30 ». */
export function formatDateTime(value: string): string {
    const date = new Date(value);
    return `${date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} à ${
        date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}
