'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  ExternalLink,
  FileText,
  FolderGit2,
  Layers,
  MessageSquare,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  MISSION_STATUSES,
  formatShortDate,
  getMissionStatusBadgeClass,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { MissionStatus, MissionSubmission } from '@/types/opportunities';

interface MissionManagementWorkspaceProps {
  missionId: string;
}

export function MissionManagementWorkspace({
  missionId,
}: MissionManagementWorkspaceProps) {
  const {
    missions,
    participations,
    proposals,
    submissions,
    teams,
    activities,
    users,
    decideProposal,
    evaluateSubmission,
    changeMissionStatus,
  } = useOpportunitiesStore();

  const myMissions = useMemo(
    () => missions.filter((m) => m.isOwner),
    [missions],
  );

  const mission = useMemo(
    () => missions.find((m) => m.id === missionId) ?? myMissions[0] ?? missions[0],
    [missions, myMissions, missionId],
  );

  const [activeTab, setActiveTab] = useState<
    'submissions' | 'proposals' | 'participants' | 'teams' | 'history'
  >('submissions');
  const [selectedSub, setSelectedSub] = useState<MissionSubmission | null>(null);
  const [evalScore, setEvalScore] = useState<string>('88');
  const [evalComment, setEvalComment] = useState<string>('');
  const [confirmSuspendStatus, setConfirmSuspendStatus] = useState<MissionStatus | null>(
    null,
  );

  if (!mission) {
    return (
      <OpportunitiesShell activeSection="missions">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            Mission introuvable
          </p>
        </div>
      </OpportunitiesShell>
    );
  }

  const missionParticipations = participations.filter((p) => p.missionId === mission.id);
  const missionProposals = proposals.filter((p) => p.missionId === mission.id);
  const missionSubmissions = submissions.filter((s) => s.missionId === mission.id);
  const missionTeams = teams.filter((t) => t.missionId === mission.id);
  const missionActivities = activities.filter((a) => a.missionId === mission.id);

  const evaluatedCount = missionSubmissions.filter(
    (s) => s.status === 'Évaluée' || s.status === 'Gagnante',
  ).length;

  const openEvaluationModal = (sub: MissionSubmission) => {
    setSelectedSub(sub);
    setEvalScore(sub.score !== undefined ? String(sub.score) : '88');
    setEvalComment(sub.evaluatorComment ?? '');
  };

  const handleEvalDecision = (
    decision: 'Évaluée' | 'Correction demandée' | 'Gagnante' | 'Refusée',
  ) => {
    if (!selectedSub) return;
    evaluateSubmission(selectedSub.id, {
      score: evalScore ? Number(evalScore) : undefined,
      comment: evalComment,
      decision,
    });
    setSelectedSub(null);
  };

  const handleStatusRequest = (next: MissionStatus) => {
    if (next === 'Suspendue' || next === 'Terminée') {
      setConfirmSuspendStatus(next);
    } else {
      changeMissionStatus(mission.id, next);
    }
  };

  return (
    <OpportunitiesShell activeSection="missions">
      <div className="space-y-6">
        {/* Barre supérieure & sélecteur rapide de mes missions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/opportunites/activites?tab=publications"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mes publications</span>
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              href={`/opportunites/missions/${mission.id}`}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Voir la fiche publique
            </Link>
          </div>

          {myMissions.length > 1 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="switch-mission"
                className="text-xs font-medium text-slate-500"
              >
                Autre mission :
              </label>
              <select
                id="switch-mission"
                value={mission.id}
                onChange={(e) => {
                  window.history.pushState(
                    {},
                    '',
                    `/opportunites/missions/${e.target.value}/gestion`,
                  );
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                {myMissions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.status})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* En-tête Tableau de gestion */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-blue-700">
                  Tableau de gestion de mission
                </span>
                <span aria-hidden="true">·</span>
                <span>{mission.category}</span>
                <span aria-hidden="true">·</span>
                <span>{mission.participationMode}</span>
              </div>
              <h1 className="mt-1.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                {mission.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${getMissionStatusBadgeClass(
                  mission.status,
                )}`}
              >
                Statut : {mission.status}
              </span>
              <select
                aria-label="Changer le statut de la mission"
                value={mission.status}
                onChange={(e) => handleStatusRequest(e.target.value as MissionStatus)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                {MISSION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    Passer à : {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Statistiques de participation */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-5">
            <div>
              <p className="text-xs text-slate-500">Participants</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {mission.participantsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Propositions</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {missionProposals.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Équipes</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {missionTeams.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Soumissions</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {missionSubmissions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Évaluations terminées</p>
              <p className="mt-1 font-mono text-xl font-bold text-blue-700 tabular-nums">
                {evaluatedCount}/{missionSubmissions.length}
              </p>
            </div>
          </div>
        </section>

        {/* Onglets internes du tableau de gestion */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
          {[
            {
              id: 'submissions' as const,
              label: `Soumissions & Évaluations (${missionSubmissions.length})`,
            },
            {
              id: 'proposals' as const,
              label: `Propositions reçues (${missionProposals.length})`,
            },
            {
              id: 'participants' as const,
              label: `Participants (${missionParticipations.length})`,
            },
            { id: 'teams' as const, label: `Équipes (${missionTeams.length})` },
            {
              id: 'history' as const,
              label: `Historique (${missionActivities.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Contenu des onglets */}
        {activeTab === 'submissions' && (
          <section className="space-y-4">
            {missionSubmissions.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Aucune soumission n’a encore été déposée sur cette mission.
              </div>
            ) : (
              missionSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3">
                      <Avatar
                        initials={sub.authorInitials}
                        name={sub.authorName}
                        tone={sub.authorTone}
                        size="md"
                      />
                      <div>
                        <p className="font-display text-base font-bold text-slate-900">
                          {sub.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          Par <span className="font-semibold text-slate-700">{sub.authorName}</span>
                          {sub.teamName ? ` · Équipe ${sub.teamName}` : ''} · Soumise le{' '}
                          {formatShortDate(sub.submittedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {sub.score !== undefined && (
                        <span className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700 tabular-nums">
                          Note : {sub.score}/100
                        </span>
                      )}
                      <span
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          sub.status === 'Gagnante'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : sub.status === 'Refusée'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : sub.status === 'Correction demandée'
                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {sub.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEvaluationModal(sub)}
                        className="rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        Évaluer / Décider
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-700">
                    {sub.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-blue-700">
                    {sub.githubUrl && (
                      <span className="inline-flex items-center gap-1">
                        <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {sub.githubUrl}
                      </span>
                    )}
                    {sub.demoUrl && (
                      <span className="inline-flex items-center gap-1">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        {sub.demoUrl}
                      </span>
                    )}
                    {sub.figmaUrl && (
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {sub.figmaUrl}
                      </span>
                    )}
                  </div>

                  {(sub.files.length > 0 || sub.documents.length > 0) && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      {[...sub.files, ...sub.documents].join(' · ')}
                    </p>
                  )}

                  {sub.evaluatorComment && (
                    <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Commentaire : </span>
                      {sub.evaluatorComment}
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === 'proposals' && (
          <section className="space-y-4">
            {missionProposals.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Aucune proposition commerciale reçue pour cette mission.
              </div>
            ) : (
              missionProposals.map((prop) => (
                <div
                  key={prop.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <Avatar
                        initials={prop.userInitials}
                        name={prop.userName}
                        tone={prop.userTone}
                        size="md"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {prop.userName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {prop.userProfession} · Envoyée le{' '}
                          {formatShortDate(prop.submittedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {prop.proposedAmount} ({prop.estimatedDelay})
                      </span>
                      <span
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          prop.status === 'Retenue'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : prop.status === 'Refusée'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {prop.status}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-700">{prop.coverMessage}</p>
                  {prop.methodology && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Méthodologie : </span>
                      {prop.methodology}
                    </p>
                  )}

                  {prop.status === 'En attente' && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => decideProposal(prop.id, 'Retenue')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sélectionner ce prestataire</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => decideProposal(prop.id, 'Refusée')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Refuser</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === 'participants' && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {missionParticipations.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                Aucun participant inscrit pour le moment.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Participant</th>
                    <th className="px-4 py-3 font-semibold">Profession</th>
                    <th className="px-4 py-3 font-semibold">Inscrit le</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {missionParticipations.map((part) => (
                    <tr key={part.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            initials={part.userInitials}
                            name={part.userName}
                            tone={part.userTone}
                            size="sm"
                          />
                          <span>{part.userName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{part.userProfession}</td>
                      <td className="px-4 py-3 font-mono text-slate-500 tabular-nums">
                        {formatShortDate(part.joinedAt)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-blue-700">
                        {part.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {activeTab === 'teams' && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {missionTeams.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Aucune équipe enregistrée sur cette mission.
              </div>
            ) : (
              missionTeams.map((team) => {
                const members = team.memberIds
                  .map((id) => users.find((u) => u.id === id))
                  .filter((u): u is NonNullable<typeof u> => Boolean(u));

                return (
                  <div
                    key={team.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                        <Users className="h-4 w-4 text-blue-700" aria-hidden="true" />
                        <span>{team.name}</span>
                      </h3>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {members.length} membre(s)
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{team.description}</p>
                    <ul className="mt-3 space-y-1 text-xs text-slate-700">
                      {members.map((m) => (
                        <li key={m.id}>
                          • {m.name} ({m.profession})
                          {m.id === team.leaderId ? ' — Responsable' : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            )}
          </section>
        )}

        {activeTab === 'history' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            {missionActivities.length === 0 ? (
              <p className="text-xs text-slate-500">
                Aucune activité enregistrée pour cette mission.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {missionActivities.map((act) => (
                  <li
                    key={act.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <span className="text-slate-700">
                      <span className="font-semibold text-slate-900">{act.actorName}</span>{' '}
                      {act.action}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {act.createdAt}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      {/* Modale d'évaluation complète d'une soumission */}
      {selectedSub && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="eval-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="eval-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Évaluer : {selectedSub.title}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Soumise par {selectedSub.authorName}
              {selectedSub.teamName ? ` (${selectedSub.teamName})` : ''}
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Note attribuée (/100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={evalScore}
                  onChange={(e) => setEvalScore(e.target.value)}
                  className="mt-1 w-32 rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm font-bold focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Commentaire d’évaluation
                </label>
                <textarea
                  rows={3}
                  value={evalComment}
                  onChange={(e) => setEvalComment(e.target.value)}
                  placeholder="Points forts, axes d’amélioration ou motif de décision..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleEvalDecision('Évaluée')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enregistrer la note</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEvalDecision('Gagnante')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sélectionner gagnant</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEvalDecision('Correction demandée')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Demander correction</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEvalDecision('Refusée')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refuser</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation changement statut sensible */}
      {confirmSuspendStatus && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-status-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="confirm-status-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Confirmer le passage au statut « {confirmSuspendStatus} »
            </h2>
            <p className="mt-2 text-xs text-slate-600">
              Cette action mettra immédiatement à jour la visibilité et l’état des
              participations pour cette mission.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmSuspendStatus(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  changeMissionStatus(mission.id, confirmSuspendStatus);
                  setConfirmSuspendStatus(null);
                }}
                className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </OpportunitiesShell>
  );
}
