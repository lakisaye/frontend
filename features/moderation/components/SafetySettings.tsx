"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Ban, EyeOff, Flag, Gavel } from "lucide-react";

import { ErrorBanner, Textarea } from "@/components/forms/fields";
import { toast } from "@/components/ui/toast";
import { Section, SettingsPage } from "@/features/accounts/components/AccountSettings";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";

import { moderationKeys, myDecisionsQuery, myReportsQuery, restrictedQuery } from "../queries";
import { appealDecision, setRestriction, type Restriction } from "../services/moderation-service";
import type { MyDecision, MyReport, RestrictedMember } from "../types";
import { PagedList } from "./PagedList";

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
const date = (iso: string) => DATE.format(new Date(iso));

/** /settings/blocking : membres bloqués et masqués. */
export function BlockingSettings() {
    return (
        <SettingsPage title="Blocages" description="Les personnes que vous ne voulez plus voir. Elles ne sont jamais prévenues.">
            <Section icon={<Ban className="size-4" />} title="Membres bloqués" id="bloques">
                <p className="mb-4 text-sm text-slate-600">Vous ne voyez plus vos contenus respectifs et ne pouvez plus vous suivre.</p>
                <PagedList label="Membres bloqués" query={restrictedQuery("block")} empty="Vous n'avez bloqué personne."
                    render={(m) => <RestrictedRow key={m.id} member={m} kind="block" action="Débloquer" />} />
            </Section>
            <Section icon={<EyeOff className="size-4" />} title="Publications masquées" id="masques">
                <p className="mb-4 text-sm text-slate-600">Leurs publications n&apos;apparaissent plus dans votre fil. Leur profil reste accessible.</p>
                <PagedList label="Membres masqués" query={restrictedQuery("mute")} empty="Vous n'avez masqué personne."
                    render={(m) => <RestrictedRow key={m.id} member={m} kind="mute" action="Réafficher" />} />
            </Section>
        </SettingsPage>
    );
}

function RestrictedRow({ member, kind, action }: { member: RestrictedMember; kind: Restriction; action: string }) {
    const queryClient = useQueryClient();
    const [pending, setPending] = useState(false);
    const lift = async () => {
        setPending(true);
        try {
            await setRestriction(kind, member.username, false);
            await queryClient.invalidateQueries();
        } catch (err) {
            toast.add({ title: "Action impossible", description: getErrorMessage(err), type: "error" });
        } finally {
            setPending(false);
        }
    };
    return (
        <li className="flex items-center gap-3 px-4 py-3">
            <ProfileAvatar name={member.display_name} src={member.avatar} size="sm" />
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">
                {member.display_name} <span className="font-normal text-slate-500">@{member.username}</span>
            </p>
            <button type="button" onClick={() => void lift()} disabled={pending} aria-label={`${action} ${member.display_name}`}
                className="h-9 shrink-0 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                {action}
            </button>
        </li>
    );
}

/** /settings/moderation : suite de mes signalements, et décisions qui me concernent. */
export function ModerationSettings() {
    return (
        <SettingsPage title="Signalements et décisions" description="Suivez vos signalements et les décisions prises sur vos contenus.">
            <Section icon={<Gavel className="size-4" />} title="Décisions sur vos contenus" id="decisions">
                <PagedList label="Décisions" query={myDecisionsQuery()} empty="Aucune décision : tout va bien de votre côté."
                    render={(d) => <DecisionRow key={d.id} decision={d} />} />
            </Section>
            <Section icon={<Flag className="size-4" />} title="Vos signalements" id="signalements">
                <PagedList label="Signalements" query={myReportsQuery()} empty="Vous n'avez rien signalé."
                    render={(r) => <ReportRow key={r.id} report={r} />} />
            </Section>
        </SettingsPage>
    );
}

function ReportRow({ report }: { report: MyReport }) {
    const [label, tone] = report.status === "open" ? ["En cours d'examen", "bg-amber-50 text-amber-800"]
        : report.action_taken ? ["Mesure prise", "bg-emerald-50 text-emerald-700"] : ["Aucune infraction", "bg-slate-100 text-slate-600"];
    return (
        <li className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{report.title || report.target_label}</p>
                <p className="text-xs text-slate-500">{report.target_label} · {report.reason_label} · signalé le {date(report.created_at)}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone}`}>{label}</span>
        </li>
    );
}

const APPEAL_LABELS: Record<string, string> = {
    pending: "Contestation en cours d'examen.",
    accepted: "Contestation acceptée : la décision est annulée.",
    rejected: "Contestation examinée : la décision est maintenue.",
};

function DecisionRow({ decision }: { decision: MyDecision }) {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setError(null);
        try {
            await appealDecision(decision.id, message.trim());
            setOpen(false);
            await queryClient.invalidateQueries({ queryKey: moderationKeys.all });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <li className="space-y-2 px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{decision.decision_label}</p>
                {decision.reversed_at && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Annulée</span>}
            </div>
            <p className="text-xs text-slate-500">
                {decision.target_label} · {decision.reason_label}{decision.decided_at && ` · ${date(decision.decided_at)}`}
                {decision.suspended_until && ` · jusqu'au ${date(decision.suspended_until)}`}
            </p>
            {decision.excerpt && (
                <blockquote className="line-clamp-3 rounded-lg bg-slate-50 px-3 py-2 text-sm break-words whitespace-pre-line text-slate-700">{decision.excerpt}</blockquote>
            )}
            {decision.message && <p className="text-sm text-slate-700"><strong className="font-semibold">Message de l&apos;équipe :</strong> {decision.message}</p>}
            {decision.appeal_status && <p className="text-sm font-medium text-slate-700">{APPEAL_LABELS[decision.appeal_status]}</p>}
            {decision.can_appeal && !open && (
                <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-blue-700 hover:underline">Contester cette décision</button>
            )}
            {open && (
                <form onSubmit={(e) => void submit(e)} className="space-y-3 pt-1">
                    {error && <ErrorBanner>{error}</ErrorBanner>}
                    <Textarea id={`appeal-${decision.id}`} label="Pourquoi cette décision est-elle une erreur ?" value={message}
                        onChange={(e) => setMessage(e.target.value)} maxLength={1000} required rows={3} hint="Une seule contestation par décision." />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">Annuler</button>
                        <button type="submit" disabled={pending || !message.trim()}
                            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">Envoyer</button>
                    </div>
                </form>
            )}
        </li>
    );
}
