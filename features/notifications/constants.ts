import {
    AtSign, BadgeCheck, Briefcase, Bug, Building2, CalendarClock, Code2, Flag, Gavel, ShieldCheck, GitBranch, FlaskConical, FolderGit2, Handshake, Heart, type LucideIcon, Megaphone,
    MessageCircle, MessageSquareReply, Rocket, SmilePlus, Star, Trophy, UserCheck, UserPlus, Users,
    MessageCircleQuestion, PackageCheck,
} from "lucide-react";

import type { NotificationActor, NotificationCategory, NotificationFilter, NotificationKind } from "./types";

export const NOTIFICATION_FILTERS: { id: NotificationFilter; label: string }[] = [
    { id: "all", label: "Toutes" },
    { id: "unread", label: "Non lues" },
];

export const CATEGORY_META: Record<NotificationCategory, { label: string; hint: string; Icon: LucideIcon; color: string }> = {
    mention: { label: "Mentions", hint: "On vous cite avec @", Icon: AtSign, color: "bg-indigo-100 text-indigo-700" },
    invitation: { label: "Invitations", hint: "Équipes, collectifs, organisations", Icon: Handshake, color: "bg-amber-100 text-amber-700" },
    social: { label: "Communauté", hint: "Abonnés, j'aime, commentaires", Icon: Users, color: "bg-rose-100 text-rose-700" },
    qa: { label: "Questions & réponses", hint: "Réponses, collaborations, bugs", Icon: MessageSquareReply, color: "bg-sky-100 text-sky-700" },
    project: { label: "Projets", hint: "Journal, étoiles, testeurs", Icon: FolderGit2, color: "bg-violet-100 text-violet-700" },
    api: { label: "API", hint: "Avis, discussions, versions", Icon: Code2, color: "bg-cyan-100 text-cyan-700" },
    job: { label: "Emplois", hint: "Candidatures et entretiens", Icon: Briefcase, color: "bg-blue-100 text-blue-700" },
    mission: { label: "Missions", hint: "Propositions, livraisons, questions", Icon: Rocket, color: "bg-indigo-100 text-indigo-700" },
    moderation: { label: "Modération", hint: "Signalements et décisions", Icon: ShieldCheck, color: "bg-slate-200 text-slate-700" },
};

/** Pastille posée sur l'avatar : icône et couleur du type de notification. */
export const KIND_META: Record<NotificationKind, { Icon: LucideIcon; color: string }> = {
    follow: { Icon: UserPlus, color: "bg-emerald-500" },
    group_added: { Icon: Users, color: "bg-blue-600" },
    collective_announcement: { Icon: Megaphone, color: "bg-amber-500" },
    post_like: { Icon: Heart, color: "bg-rose-500" },
    post_comment: { Icon: MessageCircle, color: "bg-blue-600" },
    mention: { Icon: AtSign, color: "bg-indigo-600" },
    comment_reply: { Icon: MessageSquareReply, color: "bg-blue-600" },
    comment_reaction: { Icon: SmilePlus, color: "bg-amber-500" },
    collective_invitation: { Icon: Users, color: "bg-amber-500" },
    collective_request: { Icon: Users, color: "bg-amber-500" },
    collective_accepted: { Icon: UserCheck, color: "bg-emerald-500" },
    collective_transfer: { Icon: Handshake, color: "bg-amber-500" },
    collective_like: { Icon: Heart, color: "bg-rose-500" },
    collective_comment: { Icon: MessageCircle, color: "bg-blue-600" },
    org_invitation: { Icon: Building2, color: "bg-amber-500" },
    org_request: { Icon: Building2, color: "bg-amber-500" },
    org_accepted: { Icon: Building2, color: "bg-emerald-500" },
    qa_answer: { Icon: MessageSquareReply, color: "bg-sky-600" },
    qa_accepted: { Icon: BadgeCheck, color: "bg-emerald-500" },
    qa_collaborator_invite: { Icon: Handshake, color: "bg-amber-500" },
    qa_collaborator_joined: { Icon: Handshake, color: "bg-sky-600" },
    qa_ecosystem: { Icon: Bug, color: "bg-orange-500" },
    project_invitation: { Icon: FolderGit2, color: "bg-amber-500" },
    project_joined: { Icon: UserCheck, color: "bg-violet-600" },
    project_transfer: { Icon: Handshake, color: "bg-amber-500" },
    project_entry: { Icon: Rocket, color: "bg-violet-600" },
    project_star: { Icon: Star, color: "bg-amber-500" },
    project_tester: { Icon: FlaskConical, color: "bg-teal-600" },
    api_review: { Icon: Star, color: "bg-amber-500" },
    api_discussion: { Icon: MessageCircle, color: "bg-cyan-600" },
    api_reply: { Icon: MessageSquareReply, color: "bg-cyan-600" },
    api_version: { Icon: GitBranch, color: "bg-cyan-600" },
    api_published: { Icon: Code2, color: "bg-cyan-600" },
    job_application: { Icon: Briefcase, color: "bg-blue-700" },
    job_stage: { Icon: BadgeCheck, color: "bg-blue-700" },
    job_interview: { Icon: CalendarClock, color: "bg-amber-500" },
    job_published: { Icon: Building2, color: "bg-blue-700" },
    mission_proposal: { Icon: Rocket, color: "bg-indigo-600" },
    mission_decision: { Icon: BadgeCheck, color: "bg-indigo-600" },
    mission_delivery: { Icon: PackageCheck, color: "bg-indigo-600" },
    mission_review: { Icon: BadgeCheck, color: "bg-emerald-600" },
    mission_question: { Icon: MessageCircleQuestion, color: "bg-indigo-600" },
    mission_answer: { Icon: MessageCircleQuestion, color: "bg-indigo-600" },
    mission_team_invitation: { Icon: Users, color: "bg-indigo-600" },
    mission_team: { Icon: Users, color: "bg-indigo-600" },
    mission_submission: { Icon: PackageCheck, color: "bg-indigo-600" },
    mission_results: { Icon: Trophy, color: "bg-amber-500" },
    mission_deadline: { Icon: CalendarClock, color: "bg-amber-500" },
    report_decision: { Icon: Flag, color: "bg-slate-600" },
    moderation_decision: { Icon: Gavel, color: "bg-red-600" },
    moderation_appeal: { Icon: Gavel, color: "bg-slate-600" },
};

/** Invitations et demandes : un bouton « Répondre » mène à la page où l'on accepte. */
export const NEEDS_ANSWER: NotificationKind[] = [
    "collective_invitation", "collective_request", "org_invitation", "org_request",
    "qa_collaborator_invite", "project_invitation",
];

/** « Ada », « Ada et Bob », « Ada, Bob et 3 autres ». */
export function actorsLabel(actors: Pick<NotificationActor, "display_name">[], count: number): string {
    const names = actors.map((actor) => actor.display_name);
    if (names.length === 0) return "";
    if (count <= 1) return names[0];
    if (count === 2 && names.length >= 2) return `${names[0]} et ${names[1]}`;
    const shown = names.slice(0, 2);
    const others = count - shown.length;
    return others > 0 ? `${shown.join(", ")} et ${others} ${others > 1 ? "autres" : "autre"}` : shown.join(" et ");
}

export type DateGroup = "Aujourd'hui" | "Hier" | "Cette semaine" | "Plus ancien";

/** Rubrique chronologique d'une notification (jours calendaires locaux). */
export function dateGroup(iso: string, now: Date = new Date()): DateGroup {
    const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const days = Math.round((day(now) - day(new Date(iso))) / 86_400_000);
    if (days <= 0) return "Aujourd'hui";
    if (days === 1) return "Hier";
    if (days < 7) return "Cette semaine";
    return "Plus ancien";
}

/** Badge de la barre : « 99+ » au-delà de 99. */
export function badgeLabel(count: number): string {
    return count > 99 ? "99+" : String(count);
}
