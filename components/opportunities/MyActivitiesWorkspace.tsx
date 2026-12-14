'use client';

import Link from "next/link";
import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Edit3,
  Kanban,
  Plus,
  Rocket,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { JobCard, MissionCard } from '@/components/opportunities/OpportunityCards';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  MISSION_STATUSES,
  formatShortDate,
  getApplicationStageBadgeClass,
  getMissionStatusBadgeClass,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { MissionStatus } from '@/types/opportunities';

type ActivityTab =
  | 'participations'
  | 'candidatures'
  | 'publications'
  | 'equipes'
  | 'favoris';

export function MyActivitiesWorkspace() {
  const {
    missions,
    jobs,
    organizations,
    participations,
    proposals,
    submissions,
    applications,
    teams,
    teamInvitations,
    favoriteMissionIds,
    favoriteJobIds,
    followedOrganizationIds,
    currentUserId,
    toggleFavoriteMission,
    toggleFavoriteJob,
    toggleFollowOrganization,
    respondToTeamInvitation,
    cancelSentInvitation,
    upsertMission,
    upsertJobOffer,
  } = useOpportunitiesStore();

  const [activeTab, setActiveTab] = useState<ActivityTab>(() => {
    if (typeof window === 'undefined') return 'participations';
    const param = new URLSearchParams(window.location.search).get('tab');
    if (
      param === 'participations' ||
      param === 'candidatures' ||
      param === 'publications' ||
      param === 'equipes' ||
      param === 'favoris'
    ) {
      return param;
    }
    return 'participations';
  });

  useEffect(() => {
    const syncTab = () => {
      const param = new URLSearchParams(window.location.search).get('tab');
      if (
        param === 'participations' ||
        param === 'candidatures' ||
        param === 'publications' ||
        param === 'equipes' ||
        param === 'favoris'
      ) {
        setActiveTab(param);
      }
    };
    window.addEventListener('popstate', syncTab);
    return () => window.removeEventListener('popstate', syncTab);
  }, []);

  const [missionPubFilter, setMissionPubFilter] = useState<'Toutes' | MissionStatus>(
    'Toutes',
  );

  // Données filtrées pour l'utilisateur courant
  const myParticipations = useMemo(
    () => participations.filter((p) => p.userId === currentUserId),
    [participations, currentUserId],
  );
  const myProposals = useMemo(
    () => proposals.filter((p) => p.userId === currentUserId),
    [proposals, currentUserId],
  );
  const mySubmissions = useMemo(
    () => submissions.filter((s) => s.authorId === currentUserId),
    [submissions, currentUserId],
  );
  const myApplications = useMemo(
    () => applications.filter((a) => a.applicantId === currentUserId),
    [applications, currentUserId],
  );
  const myMissions = useMemo(
    () => missions.filter((m) => m.isOwner || m.creatorId === currentUserId),
    [missions, currentUserId],
  );
  const myJobs = useMemo(() => jobs.filter((j) => j.isOwner), [jobs]);

  const filteredMyMissions = useMemo(() => {
    if (missionPubFilter === 'Toutes') return myMissions;
    return myMissions.filter((m) => m.status === missionPubFilter);
  }, [myMissions, missionPubFilter]);

  const createdTeams = useMemo(
    () => teams.filter((t) => t.leaderId === currentUserId),
    [teams, currentUserId],
  );
  const joinedTeams = useMemo(
    () =>
      teams.filter(
        (t) => t.memberIds.includes(currentUserId) && t.leaderId !== currentUserId,
      ),
    [teams, currentUserId],
  );
  const receivedInvitations = teamInvitations.filter(
    (inv) => inv.direction === 'received',
  );
  const sentInvitations = teamInvitations.filter((inv) => inv.direction === 'sent');

  const favMissions = missions.filter((m) => favoriteMissionIds.includes(m.id));
  const favJobs = jobs.filter((j) => favoriteJobIds.includes(j.id));
  const followedOrgs = organizations.filter((o) =>
    followedOrganizationIds.includes(o.id),
  );

  const tabs: { id: ActivityTab; label: string; count: number }[] = [
    {
      id: 'participations',
      label: 'Mes participations',
      count: myParticipations.length,
    },
    {
      id: 'candidatures',
      label: 'Mes candidatures',
      count: myApplications.length,
    },
    {
      id: 'publications',
      label: 'Mes publications',
      count: myMissions.length + myJobs.length,
    },
    {
      id: 'equipes',
      label: 'Mes équipes',
      count: createdTeams.length + joinedTeams.length,
    },
    {
      id: 'favoris',
      label: 'Mes favoris',
      count: favMissions.length + favJobs.length + followedOrgs.length,
    },
  ];

  return (
    <OpportunitiesShell activeSection="activities">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Espace personnel centralisé
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Mes activités
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Suivez vos participations, propositions, candidatures, publications, équipes
              et favoris au même endroit.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/opportunites/missions/nouvelle"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nouvelle mission</span>
            </Link>
            <Link
              href="/opportunites/emplois/nouvelle"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nouvelle offre</span>
            </Link>
          </div>
        </div>

        {/* Barre d'onglets */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span className="font-mono text-[11px] opacity-80 tabular-nums">
                ({tab.count})
              </span>
            </button>
          ))}
        </div>

        {/* 1. Mes participations */}
        {activeTab === 'participations' && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Missions rejointes ({myParticipations.length})
              </h2>
              {myParticipations.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  Vous n’avez pas encore rejoint de mission.{' '}
                  <Link
                    href="/opportunites/missions"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Parcourir les missions
                  </Link>
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {myParticipations.map((part) => {
                    const mission = missions.find((m) => m.id === part.missionId);
                    if (!mission) return null;
                    return (
                      <div
                        key={part.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <Link
                            href={`/opportunites/missions/${mission.id}`}
                            className="text-sm font-bold text-slate-900 hover:text-blue-700"
                          >
                            {mission.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {mission.category} · {mission.participationMode} · Rejointe le{' '}
                            {formatShortDate(part.joinedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                            {part.status}
                          </span>
                          <Link
                            href={`/opportunites/missions/${mission.id}`}
                            className="text-xs font-semibold text-slate-700 hover:text-blue-700"
                          >
                            Ouvrir →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Propositions envoyées ({myProposals.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {myProposals.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Aucune proposition commerciale envoyée.
                    </p>
                  ) : (
                    myProposals.map((prop) => {
                      const mission = missions.find((m) => m.id === prop.missionId);
                      return (
                        <div
                          key={prop.id}
                          className="rounded-xl border border-slate-200 p-4 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              href={`/opportunites/missions/${prop.missionId}`}
                              className="font-bold text-slate-900 hover:text-blue-700"
                            >
                              {mission?.title ?? 'Mission'}
                            </Link>
                            <span className="font-semibold text-blue-700">
                              {prop.status}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-slate-700">
                            {prop.proposedAmount} · Délai : {prop.estimatedDelay}
                          </p>
                          <p className="mt-1 text-slate-600">{prop.coverMessage}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Mes soumissions ({mySubmissions.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {mySubmissions.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Aucun livrable soumis pour le moment.
                    </p>
                  ) : (
                    mySubmissions.map((sub) => {
                      const mission = missions.find((m) => m.id === sub.missionId);
                      return (
                        <div
                          key={sub.id}
                          className="rounded-xl border border-slate-200 p-4 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-slate-900">{sub.title}</p>
                            <span className="font-semibold text-blue-700">
                              {sub.status}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Mission : {mission?.title} ·{' '}
                            {formatShortDate(sub.submittedAt)}
                          </p>
                          <Link
                            href={`/opportunites/missions/${sub.missionId}`}
                            className="mt-2 inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                          >
                            <Edit3 className="h-3 w-3" aria-hidden="true" />
                            <span>Consulter ou modifier sur la fiche mission</span>
                          </Link>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* 2. Mes candidatures */}
        {activeTab === 'candidatures' && (
          <section className="space-y-4">
            {myApplications.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="font-display text-base font-bold text-slate-900">
                  Aucune candidature envoyée pour le moment
                </p>
                <Link
                  href="/opportunites/emplois"
                  className="mt-3 inline-block rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Explorer les offres d’emploi
                </Link>
              </div>
            ) : (
              myApplications.map((app) => {
                const job = jobs.find((j) => j.id === app.jobId);
                return (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-xs font-semibold text-blue-700">
                          {job?.organizationName} · {job?.contractType}
                        </p>
                        <Link
                          href={`/opportunites/emplois/${app.jobId}`}
                          className="mt-1 block font-display text-lg font-bold text-slate-900 hover:text-blue-700"
                        >
                          {job?.title}
                        </Link>
                        <p className="mt-1 text-xs text-slate-500">
                          CV transmis : <span className="font-mono">{app.cvName}</span> ·
                          Envoyée le {formatShortDate(app.appliedAt)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex self-start rounded-lg border px-3 py-1 text-xs font-semibold ${getApplicationStageBadgeClass(
                          app.stage,
                        )}`}
                      >
                        Statut : {app.stage}
                      </span>
                    </div>

                    {app.interview && (
                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
                        <p className="inline-flex items-center gap-1.5 font-bold text-amber-900">
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          Entretien programmé : {app.interview.type} le{' '}
                          {app.interview.date} à {app.interview.time}
                        </p>
                        <p className="mt-1 text-amber-800">
                          Lieu / Lien : {app.interview.locationOrLink}
                        </p>
                        <p className="mt-0.5 text-amber-700">
                          {app.interview.instructions}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-xs font-semibold text-slate-800">
                        Historique de progression
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-slate-600">
                        {app.history.map((h) => (
                          <li key={h.id} className="flex justify-between gap-2">
                            <span>
                              <span className="font-semibold text-slate-900">
                                {h.stage} :{' '}
                              </span>
                              {h.note}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                              {formatShortDate(h.date)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* 3. Mes publications */}
        {activeTab === 'publications' && (
          <div className="space-y-6">
            {/* Stats publications */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Missions publiées</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {myMissions.filter((m) => m.status !== 'Brouillon').length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Brouillons (missions & offres)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {myMissions.filter((m) => m.status === 'Brouillon').length +
                    myJobs.filter((j) => j.status === 'Brouillon').length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Offres d’emploi gérées</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {myJobs.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Total participants reçus</p>
                <p className="mt-1 font-mono text-2xl font-bold text-blue-700 tabular-nums">
                  {myMissions.reduce((acc, m) => acc + m.participantsCount, 0)}
                </p>
              </div>
            </div>

            {/* Mes missions avec filtres par statut */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <Rocket className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>Mes missions ({filteredMyMissions.length})</span>
                </h2>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMissionPubFilter('Toutes')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      missionPubFilter === 'Toutes'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Toutes
                  </button>
                  {MISSION_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMissionPubFilter(st)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        missionPubFilter === st
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st === 'Brouillon'
                        ? 'Brouillons'
                        : st === 'Ouverte'
                          ? 'Ouvertes'
                          : st === 'Terminée'
                            ? 'Terminées'
                            : st === 'Suspendue'
                              ? 'Suspendues'
                              : st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {filteredMyMissions.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">
                    Aucune mission dans ce statut.
                  </p>
                ) : (
                  filteredMyMissions.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getMissionStatusBadgeClass(
                              m.status,
                            )}`}
                          >
                            {m.status}
                          </span>
                          <span className="text-xs text-slate-500">
                            {m.category} · {m.participationMode}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {m.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono tabular-nums">
                            {m.participantsCount}
                          </span>{' '}
                          participant(s) · {m.budgetLabel}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {m.status === 'Brouillon' && (
                          <button
                            type="button"
                            onClick={() => upsertMission({ ...m, status: 'Ouverte' }, false)}
                            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Publier maintenant
                          </button>
                        )}
                        <Link
                          href={`/opportunites/missions/${m.id}/gestion`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tableau de gestion</span>
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Mes offres d'emploi publiées & brouillons */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <Briefcase className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>Mes offres d’emploi ({myJobs.length})</span>
                </h2>
                <Link
                  href="/opportunites/recrutement"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tableau de recrutement</span>
                </Link>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {myJobs.map((j) => (
                  <div
                    key={j.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        <span
                          className={
                            j.status === 'Brouillon'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }
                        >
                          {j.status}
                        </span>
                        {' · '}
                        {j.contractType} · {j.location}
                      </p>
                      <Link
                        href={`/opportunites/emplois/${j.id}`}
                        className="mt-0.5 block text-sm font-bold text-slate-900 hover:text-blue-700"
                      >
                        {j.title}
                      </Link>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {j.applicantsCount} candidature(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {j.status === 'Brouillon' && (
                        <button
                          type="button"
                          onClick={() => upsertJobOffer({ ...j, status: 'Publiée' }, false)}
                          className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Publier l’offre
                        </button>
                      )}
                      <Link
                        href="/opportunites/recrutement"
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Candidats →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 4. Mes équipes */}
        {activeTab === 'equipes' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Link
                href="/opportunites/equipes"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ouvrir l’espace complet des équipes</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Équipes créées ({createdTeams.length})
                </h2>
                <div className="mt-3 space-y-3">
                  {createdTeams.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-200 p-4 text-xs"
                    >
                      <p className="font-bold text-slate-900">{t.name}</p>
                      <p className="mt-0.5 text-slate-600">{t.description}</p>
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        {t.memberIds.length} membre(s)
                      </p>
                    </div>
                  ))}
                </div>

                <h3 className="mt-6 font-display text-base font-bold text-slate-900">
                  Équipes rejointes ({joinedTeams.length})
                </h3>
                <div className="mt-3 space-y-3">
                  {joinedTeams.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-200 p-4 text-xs"
                    >
                      <p className="font-bold text-slate-900">{t.name}</p>
                      <p className="mt-0.5 text-slate-600">{t.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Invitations reçues ({receivedInvitations.length})
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {receivedInvitations.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{inv.teamName}</p>
                          <p className="text-[11px] text-slate-500">
                            De {inv.fromUserName} · {inv.status}
                          </p>
                        </div>
                        {inv.status === 'En attente' && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => respondToTeamInvitation(inv.id, true)}
                              className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                              aria-label="Accepter"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => respondToTeamInvitation(inv.id, false)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                              aria-label="Refuser"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Invitations envoyées ({sentInvitations.length})
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {sentInvitations.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{inv.toUserName}</p>
                          <p className="text-[11px] text-slate-500">
                            {inv.teamName} · {inv.status}
                          </p>
                        </div>
                        {inv.status === 'En attente' && (
                          <button
                            type="button"
                            onClick={() => cancelSentInvitation(inv.id)}
                            className="text-[11px] font-semibold text-slate-600 hover:text-rose-600"
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* 5. Mes favoris */}
        {activeTab === 'favoris' && (
          <div className="space-y-6">
            <section>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Bookmark className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Missions enregistrées ({favMissions.length})</span>
              </h2>
              {favMissions.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Aucune mission enregistrée.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {favMissions.map((m) => (
                    <MissionCard
                      key={m.id}
                      mission={m}
                      isFavorite
                      onToggleFavorite={toggleFavoriteMission}
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Briefcase className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Offres d’emploi enregistrées ({favJobs.length})</span>
              </h2>
              {favJobs.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Aucune offre enregistrée.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {favJobs.map((j) => (
                    <JobCard
                      key={j.id}
                      job={j}
                      isFavorite
                      onToggleFavorite={toggleFavoriteJob}
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Building2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Organisations suivies ({followedOrgs.length})</span>
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {followedOrgs.map((org) => (
                  <div
                    key={org.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        initials={org.monogram}
                        name={org.name}
                        tone={org.tone}
                        size="md"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{org.name}</p>
                        <p className="text-[11px] text-slate-500">{org.sector}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFollowOrganization(org.id, org.name)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Ne plus suivre
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </OpportunitiesShell>
  );
}
