'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Flag,
  FolderGit2,
  Layers,
  MapPin,
  MessageCircleQuestion,
  Paperclip,
  Plus,
  Send,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { MissionCard } from '@/components/opportunities/OpportunityCards';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  formatShortDate,
  getMissionStatusBadgeClass,
  getParticipationModeDescription,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { MissionSubmission } from '@/types/opportunities';

interface MissionDetailWorkspaceProps {
  missionId: string;
}

export function MissionDetailWorkspace({ missionId }: MissionDetailWorkspaceProps) {
  const {
    missions,
    participations,
    proposals,
    submissions,
    teams,
    questions,
    users,
    favoriteMissionIds,
    reportedMissionIds,
    currentUserId,
    toggleFavoriteMission,
    participateInMission,
    submitProposal,
    submitWork,
    updateSubmission,
    createTeam,
    joinTeam,
    askMissionQuestion,
    answerMissionQuestion,
    reportMission,
  } = useOpportunitiesStore();

  const mission = useMemo(
    () => missions.find((m) => m.id === missionId) ?? missions[0],
    [missions, missionId],
  );

  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [editingSubmission, setEditingSubmission] = useState<MissionSubmission | null>(null);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  // Formulaire Proposition
  const [proposedAmount, setProposedAmount] = useState('');
  const [estimatedDelay, setEstimatedDelay] = useState('3 semaines');
  const [coverMessage, setCoverMessage] = useState('');
  const [methodology, setMethodology] = useState('');

  // Formulaire Soumission / Livrable
  const [subTitle, setSubTitle] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [subGithub, setSubGithub] = useState('');
  const [subDemo, setSubDemo] = useState('');
  const [subFigma, setSubFigma] = useState('');
  const [subFilesInput, setSubFilesInput] = useState('livrable-principal.zip');
  const [subDocsInput, setSubDocsInput] = useState('Documentation_Technique.pdf');
  const [subTeamId, setSubTeamId] = useState('');

  // Formulaire Équipe
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');
  const [invitedIds, setInvitedIds] = useState<string[]>([]);

  // Formulaire Q&R
  const [questionText, setQuestionText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Signalement
  const [reportReason, setReportReason] = useState('Contenu trompeur ou hors-sujet');

  if (!mission) {
    return (
      <OpportunitiesShell activeSection="missions">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            Mission introuvable
          </p>
          <Link
            href="/opportunites/missions"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour au catalogue des missions
          </Link>
        </div>
      </OpportunitiesShell>
    );
  }

  const missionParticipations = participations.filter((p) => p.missionId === mission.id);
  const missionProposals = proposals.filter((p) => p.missionId === mission.id);
  const missionSubmissions = submissions.filter((s) => s.missionId === mission.id);
  const missionTeams = teams.filter((t) => t.missionId === mission.id);
  const missionQuestions = questions.filter((q) => q.missionId === mission.id);

  const isFavorite = favoriteMissionIds.includes(mission.id);
  const isReported = reportedMissionIds.includes(mission.id);
  const hasJoined = missionParticipations.some((p) => p.userId === currentUserId);
  const myProposals = missionProposals.filter((p) => p.userId === currentUserId);
  const mySubmissions = missionSubmissions.filter((s) => s.authorId === currentUserId);
  const myTeamsForMission = missionTeams.filter((t) =>
    t.memberIds.includes(currentUserId),
  );

  const similarMissions = missions
    .filter(
      (m) =>
        m.id !== mission.id &&
        m.status !== 'Brouillon' &&
        (m.category === mission.category || m.domain === mission.domain),
    )
    .slice(0, 3);

  const openNewSubmission = () => {
    setEditingSubmission(null);
    setSubTitle('');
    setSubDesc('');
    setSubGithub('');
    setSubDemo('');
    setSubFigma('');
    setSubFilesInput('livrable-v1.zip');
    setSubDocsInput('Note_livraison.pdf');
    setSubTeamId(myTeamsForMission[0]?.id ?? '');
    setSubmissionModalOpen(true);
  };

  const openEditSubmission = (sub: MissionSubmission) => {
    setEditingSubmission(sub);
    setSubTitle(sub.title);
    setSubDesc(sub.description);
    setSubGithub(sub.githubUrl ?? '');
    setSubDemo(sub.demoUrl ?? '');
    setSubFigma(sub.figmaUrl ?? '');
    setSubFilesInput(sub.files.join(', '));
    setSubDocsInput(sub.documents.join(', '));
    setSubTeamId(sub.teamId ?? '');
    setSubmissionModalOpen(true);
  };

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposedAmount.trim() || !coverMessage.trim()) return;
    submitProposal(mission.id, {
      proposedAmount,
      estimatedDelay,
      coverMessage,
      methodology,
    });
    setProposalModalOpen(false);
    setProposedAmount('');
    setCoverMessage('');
    setMethodology('');
  };

  const handleSubmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim() || !subDesc.trim()) return;
    const files = subFilesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const documents = subDocsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingSubmission) {
      updateSubmission(editingSubmission.id, {
        title: subTitle,
        description: subDesc,
        files,
        githubUrl: subGithub,
        demoUrl: subDemo,
        figmaUrl: subFigma,
        documents,
      });
    } else {
      submitWork(mission.id, {
        title: subTitle,
        description: subDesc,
        files,
        githubUrl: subGithub,
        demoUrl: subDemo,
        figmaUrl: subFigma,
        documents,
        teamId: subTeamId || undefined,
      });
    }
    setSubmissionModalOpen(false);
  };

  const handleCreateTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    createTeam({
      name: teamName,
      description:
        teamDesc.trim() || `Équipe constituée pour la mission « ${mission.title} ».`,
      missionId: mission.id,
      invitedUserIds: invitedIds,
    });
    setTeamModalOpen(false);
    setTeamName('');
    setTeamDesc('');
    setInvitedIds([]);
  };

  return (
    <OpportunitiesShell activeSection="missions">
      <div className="space-y-6">
        {/* Fil d'Ariane */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/opportunites/missions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour aux missions</span>
          </Link>

          {mission.isOwner && (
            <Link
              href={`/opportunites/missions/${mission.id}/gestion`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tableau de gestion de la mission</span>
            </Link>
          )}
        </div>

        {/* En-tête Mission */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-blue-700">{mission.category}</span>
                <span aria-hidden="true">·</span>
                <span>{mission.domain}</span>
                <span aria-hidden="true">·</span>
                <span>Mode : {mission.participationMode}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getMissionStatusBadgeClass(
                    mission.status,
                  )}`}
                >
                  {mission.status}
                </span>
              </div>

              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                {mission.title}
              </h1>

              {/* Créateur */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Avatar
                  initials={mission.creatorInitials}
                  name={mission.creatorName}
                  tone={mission.creatorTone}
                  size="md"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {mission.creatorName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {mission.creatorRole}
                    {mission.organizationName ? ` · ${mission.organizationName}` : ''}
                    {mission.isIndividualCreator ? ' · Particulier' : ' · Organisation'}
                  </p>
                </div>
              </div>
            </div>

            {/* Panneau d'actions principales adaptées au mode */}
            <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:items-end">
              <div className="flex flex-wrap items-center gap-2">
                {!hasJoined ? (
                  <button
                    type="button"
                    onClick={() => participateInMission(mission.id)}
                    className="whitespace-nowrap shrink-0 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                  >
                    Participer à la mission
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Participation confirmée
                  </span>
                )}

                {mission.participationMode === 'Attribution' ? (
                  <button
                    type="button"
                    onClick={() => setProposalModalOpen(true)}
                    className="whitespace-nowrap shrink-0 rounded-xl border border-blue-700 bg-white px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    Soumettre une proposition
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openNewSubmission}
                    className="whitespace-nowrap shrink-0 rounded-xl border border-blue-700 bg-white px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    Soumettre un travail
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleFavoriteMission(mission.id, mission.title)}
                  aria-pressed={isFavorite}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                    isFavorite
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={isFavorite ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{isFavorite ? 'Favori' : 'Favoris'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {mission.participationFormat !== 'Individuelle' && (
                  <button
                    type="button"
                    onClick={() => setTeamModalOpen(true)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Créer une équipe</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  disabled={isReported}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 disabled:opacity-60"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isReported ? 'Signalée' : 'Signaler'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bandeau explicatif du mode de participation */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
            <span className="font-semibold text-slate-900">
              Mode {mission.participationMode} :{' '}
            </span>
            {getParticipationModeDescription(mission.participationMode)}
          </div>
        </section>

        {/* Grille 2 colonnes : Contenu détaillé (gauche) + Rémunération & Calendrier (droite) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Description, Contexte, Problème & Cahier des charges */}
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Description détaillée
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {mission.detailedDescription}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Contexte & objectifs
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {mission.contextAndObjectives}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Problématique : </span>
                  {mission.problemToSolve}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Cahier des charges & critères d’acceptation
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {mission.specifications}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Livrables attendus
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {mission.deliverables.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Critères d’acceptation
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {mission.acceptanceCriteria.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Layers
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Compétences, technologies & conditions
                </h3>
                <div className="mt-2 space-y-2 text-xs text-slate-700">
                  <p>
                    <span className="font-semibold text-slate-900">Compétences requises : </span>
                    {mission.skills.join(' · ')}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Technologies / Outils : </span>
                    {mission.technologies.join(' · ')}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Conditions de participation : </span>
                    {mission.participationConditions}
                  </p>
                </div>

                {mission.attachments.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-900">
                      Pièces jointes ({mission.attachments.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {mission.attachments.map((att) => (
                        <span
                          key={att.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                        >
                          <Paperclip className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span className="font-medium">{att.name}</span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {att.size}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Espace Soumissions ou Propositions selon le mode */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {mission.participationMode === 'Attribution'
                      ? `Propositions reçues (${missionProposals.length})`
                      : `Soumissions & livrables (${missionSubmissions.length})`}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {mission.participationMode === 'Attribution'
                      ? 'Envoyez une offre chiffrée et votre approche méthodologique.'
                      : 'Déposez votre réalisation (code, démonstration, Figma, documents) ou modifiez un dépôt existant.'}
                  </p>
                </div>

                {mission.participationMode === 'Attribution' ? (
                  <button
                    type="button"
                    onClick={() => setProposalModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Nouvelle proposition</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openNewSubmission}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Déposer une soumission</span>
                  </button>
                )}
              </div>

              {mission.participationMode === 'Attribution' ? (
                <div className="mt-4 space-y-3">
                  {myProposals.length > 0 && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                      <p className="text-xs font-semibold text-blue-800">
                        Votre proposition envoyée
                      </p>
                      {myProposals.map((p) => (
                        <div key={p.id} className="mt-2 text-xs text-slate-700">
                          <p className="font-semibold text-slate-900">
                            {p.proposedAmount} · Délai : {p.estimatedDelay} · Statut :{' '}
                            {p.status}
                          </p>
                          <p className="mt-1">{p.coverMessage}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {missionProposals.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">
                      Aucune proposition pour le moment. Soyez le premier à soumettre
                      votre offre.
                    </p>
                  ) : (
                    missionProposals.map((prop) => (
                      <div
                        key={prop.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              initials={prop.userInitials}
                              name={prop.userName}
                              tone={prop.userTone}
                              size="sm"
                            />
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {prop.userName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {prop.userProfession}
                              </p>
                            </div>
                          </div>
                          <div className="text-right text-xs">
                            <p className="font-mono font-semibold text-slate-900">
                              {prop.proposedAmount}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Délai : {prop.estimatedDelay} · {prop.status}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-700">{prop.coverMessage}</p>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {missionSubmissions.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Aucune soumission déposée pour le moment.
                    </p>
                  ) : (
                    missionSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              initials={sub.authorInitials}
                              name={sub.authorName}
                              tone={sub.authorTone}
                              size="sm"
                            />
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {sub.title}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Par {sub.authorName}
                                {sub.teamName ? ` · Équipe ${sub.teamName}` : ''} · Le{' '}
                                {formatShortDate(sub.submittedAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {sub.score !== undefined && (
                              <span className="font-mono text-xs font-bold text-blue-700 tabular-nums">
                                {sub.score}/100
                              </span>
                            )}
                            <span className="text-xs font-semibold text-slate-700">
                              {sub.status}
                            </span>
                            {sub.authorId === currentUserId && (
                              <button
                                type="button"
                                onClick={() => openEditSubmission(sub)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <Edit3 className="h-3 w-3" aria-hidden="true" />
                                Modifier
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                          {sub.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-blue-700">
                          {sub.githubUrl && (
                            <span className="inline-flex items-center gap-1 font-medium">
                              <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                              GitHub : {sub.githubUrl}
                            </span>
                          )}
                          {sub.demoUrl && (
                            <span className="inline-flex items-center gap-1 font-medium">
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              Démo : {sub.demoUrl}
                            </span>
                          )}
                          {sub.figmaUrl && (
                            <span className="inline-flex items-center gap-1 font-medium">
                              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                              Figma : {sub.figmaUrl}
                            </span>
                          )}
                        </div>

                        {(sub.files.length > 0 || sub.documents.length > 0) && (
                          <p className="mt-2 text-[11px] text-slate-500">
                            Fichiers : {[...sub.files, ...sub.documents].join(' · ')}
                          </p>
                        )}

                        {sub.evaluatorComment && (
                          <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">
                              Retour d’évaluation :{' '}
                            </span>
                            {sub.evaluatorComment}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </section>

            {/* Équipes participantes */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Équipes participantes ({missionTeams.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Rejoignez une équipe existante ou formez la vôtre pour collaborer.
                  </p>
                </div>
                {mission.participationFormat !== 'Individuelle' && (
                  <button
                    type="button"
                    onClick={() => setTeamModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Créer une équipe</span>
                  </button>
                )}
              </div>

              {missionTeams.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  Aucune équipe constituée sur cette mission pour le moment.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {missionTeams.map((team) => {
                    const isMember = team.memberIds.includes(currentUserId);
                    const members = team.memberIds
                      .map((id) => users.find((u) => u.id === id))
                      .filter((u): u is NonNullable<typeof u> => Boolean(u));

                    return (
                      <div
                        key={team.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">{team.name}</p>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {team.memberIds.length} membre(s)
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600">{team.description}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-slate-700">
                            {members.map((m) => (
                              <span key={m.id}>
                                {m.name}
                                {m.id === team.leaderId ? ' (Resp.)' : ''}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <Link
                            href="/opportunites/equipes"
                            className="text-xs font-semibold text-slate-600 hover:text-blue-700"
                          >
                            Détail de l’équipe
                          </Link>
                          {isMember ? (
                            <span className="text-xs font-semibold text-emerald-700">
                              Membre
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => joinTeam(team.id)}
                              className="rounded-lg bg-blue-700 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              Rejoindre
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Questions & Réponses */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <MessageCircleQuestion className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Questions et réponses ({missionQuestions.length})</span>
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!questionText.trim()) return;
                  askMissionQuestion(mission.id, questionText);
                  setQuestionText('');
                }}
                className="mt-4 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="text"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Poser une question publique au créateur de la mission..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Poser une question</span>
                </button>
              </form>

              <div className="mt-5 space-y-4">
                {missionQuestions.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Aucune question posée pour l’instant.
                  </p>
                ) : (
                  missionQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          initials={q.authorInitials}
                          name={q.authorName}
                          tone={q.authorTone}
                          size="sm"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {q.authorName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {q.authorRole} · {formatShortDate(q.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs font-medium text-slate-800">
                        {q.question}
                      </p>

                      {q.answer ? (
                        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                          <p className="font-semibold text-blue-800">
                            Réponse de {q.answer.authorName} ·{' '}
                            {formatShortDate(q.answer.answeredAt)}
                          </p>
                          <p className="mt-1">{q.answer.content}</p>
                        </div>
                      ) : (
                        mission.isOwner && (
                          <div className="mt-3 flex gap-2">
                            <input
                              type="text"
                              value={replyDrafts[q.id] ?? ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              placeholder="Répondre en tant que créateur..."
                              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const text = replyDrafts[q.id] ?? '';
                                if (!text.trim()) return;
                                answerMissionQuestion(q.id, text);
                                setReplyDrafts((prev) => ({ ...prev, [q.id]: '' }));
                              }}
                              className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              Répondre
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Colonne latérale : Rémunération, Calendrier & Participants */}
          <aside className="space-y-5 lg:col-span-4">
            {/* Rémunération */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Rémunération & format
              </h2>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Modèle</span>
                  <span className="font-semibold text-slate-900">
                    {mission.compensationModel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Budget / Récompense</span>
                  <span className="font-mono font-bold text-blue-700 tabular-nums">
                    {mission.budgetLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Format</span>
                  <span className="font-medium text-slate-800">
                    {mission.participationFormat}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Niveau souhaité</span>
                  <span className="font-medium text-slate-800">
                    {mission.experienceLevel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Localisation</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                    <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    {mission.location}
                  </span>
                </div>
              </div>

              {mission.milestones && mission.milestones.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-900">
                    Paiement par étapes
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {mission.milestones.map((ms) => (
                      <li
                        key={ms.id}
                        className="flex items-center justify-between text-slate-600"
                      >
                        <span className="truncate pr-2">{ms.title}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {ms.amount} ({ms.percentage}%)
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Calendrier */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <Calendar className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Calendrier</span>
              </h2>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Publiée le</dt>
                  <dd className="font-medium text-slate-900">
                    {formatShortDate(mission.publishedAt)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Début estimé</dt>
                  <dd className="font-medium text-slate-900">
                    {formatShortDate(mission.startDate)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Limite participation</dt>
                  <dd className="font-semibold text-amber-700">
                    {formatShortDate(mission.participationDeadline)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Livraison finale</dt>
                  <dd className="font-medium text-slate-900">
                    {formatShortDate(mission.deliveryDeadline)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Durée estimée</dt>
                  <dd className="font-medium text-slate-900">
                    {mission.estimatedDuration}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Participants */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Participants
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                  {mission.participantsCount} / {mission.maxParticipants}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {missionParticipations.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Les premiers participants inscrits apparaîtront ici.
                  </p>
                ) : (
                  missionParticipations.map((part) => (
                    <div key={part.id} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          initials={part.userInitials}
                          name={part.userName}
                          tone={part.userTone}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {part.userName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {part.userProfession}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-slate-600">
                        {part.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>
        </div>

        {/* Missions similaires */}
        {similarMissions.length > 0 && (
          <section className="pt-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Missions similaires
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {similarMissions.map((sim) => (
                <MissionCard
                  key={sim.id}
                  mission={sim}
                  isFavorite={favoriteMissionIds.includes(sim.id)}
                  onToggleFavorite={toggleFavoriteMission}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Modale Proposition (Mode Attribution) */}
      {proposalModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proposal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="proposal-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Soumettre une proposition
              </h2>
              <button
                type="button"
                onClick={() => setProposalModalOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleProposalSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Tarif ou budget proposé *
                  </label>
                  <input
                    type="text"
                    required
                    value={proposedAmount}
                    onChange={(e) => setProposedAmount(e.target.value)}
                    placeholder="Ex : 2 600 $"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Délai estimé *
                  </label>
                  <input
                    type="text"
                    required
                    value={estimatedDelay}
                    onChange={(e) => setEstimatedDelay(e.target.value)}
                    placeholder="Ex : 3 semaines"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Message de présentation *
                </label>
                <textarea
                  required
                  rows={3}
                  value={coverMessage}
                  onChange={(e) => setCoverMessage(e.target.value)}
                  placeholder="Expliquez votre expérience pertinente pour cette mission..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Approche & méthodologie
                </label>
                <textarea
                  rows={3}
                  value={methodology}
                  onChange={(e) => setMethodology(e.target.value)}
                  placeholder="Décrivez les étapes clés de réalisation..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProposalModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Envoyer la proposition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Soumission de travail / livrable */}
      {submissionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submission-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="submission-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                {editingSubmission
                  ? 'Modifier votre soumission'
                  : 'Soumettre un travail / livrable'}
              </h2>
              <button
                type="button"
                onClick={() => setSubmissionModalOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmissionSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Titre du livrable *
                </label>
                <input
                  type="text"
                  required
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="Ex : Prototype moteur v1.0 + tests"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Description détaillée *
                </label>
                <textarea
                  required
                  rows={3}
                  value={subDesc}
                  onChange={(e) => setSubDesc(e.target.value)}
                  placeholder="Résumez l’architecture, les choix réalisés et les instructions de test..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              {!editingSubmission && myTeamsForMission.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Soumission au nom d’une équipe (optionnel)
                  </label>
                  <select
                    value={subTeamId}
                    onChange={(e) => setSubTeamId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Soumission individuelle</option>
                    {myTeamsForMission.map((t) => (
                      <option key={t.id} value={t.id}>
                        Équipe : {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Lien GitHub
                  </label>
                  <input
                    type="url"
                    value={subGithub}
                    onChange={(e) => setSubGithub(e.target.value)}
                    placeholder="https://github.com/..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Lien Démonstration
                  </label>
                  <input
                    type="url"
                    value={subDemo}
                    onChange={(e) => setSubDemo(e.target.value)}
                    placeholder="https://demo.example.com"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Lien Figma (optionnel)
                </label>
                <input
                  type="url"
                  value={subFigma}
                  onChange={(e) => setSubFigma(e.target.value)}
                  placeholder="https://figma.com/file/..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Fichiers joints (séparés par virgule)
                  </label>
                  <input
                    type="text"
                    value={subFilesInput}
                    onChange={(e) => setSubFilesInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Documents (séparés par virgule)
                  </label>
                  <input
                    type="text"
                    value={subDocsInput}
                    onChange={(e) => setSubDocsInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmissionModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {editingSubmission ? 'Enregistrer les modifications' : 'Publier la soumission'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Création d'équipe */}
      {teamModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="team-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Créer une équipe pour cette mission
              </h2>
              <button
                type="button"
                onClick={() => setTeamModalOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateTeamSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nom de l’équipe *
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Ex : Équipe Horizon"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Description & objectifs
                </label>
                <textarea
                  rows={2}
                  value={teamDesc}
                  onChange={(e) => setTeamDesc(e.target.value)}
                  placeholder="Rôles recherchés et organisation..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Inviter des membres (optionnel)
                </p>
                <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2.5">
                  {users
                    .filter((u) => u.id !== currentUserId)
                    .map((u) => {
                      const checked = invitedIds.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs hover:bg-slate-50"
                        >
                          <span>
                            <span className="font-semibold text-slate-900">{u.name}</span>
                            <span className="text-slate-500"> · {u.profession}</span>
                          </span>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setInvitedIds((prev) =>
                                prev.includes(u.id)
                                  ? prev.filter((id) => id !== u.id)
                                  : [...prev, u.id],
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 text-blue-700"
                          />
                        </label>
                      );
                    })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTeamModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Créer l’équipe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Signalement */}
      {reportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-mission-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <h2 id="report-mission-title" className="font-display text-base font-bold">
                Signaler cette mission
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Confirmez le motif de signalement avant transmission à la modération.
            </p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option>Contenu trompeur ou hors-sujet</option>
              <option>Conditions de rémunération non conformes</option>
              <option>Suspicion de fraude ou phishing</option>
              <option>Doublon</option>
            </select>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  reportMission(mission.id, reportReason);
                  setReportModalOpen(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirmer le signalement
              </button>
            </div>
          </div>
        </div>
      )}
    </OpportunitiesShell>
  );
}
