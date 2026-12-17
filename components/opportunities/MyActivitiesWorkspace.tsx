'use client';

import Link from "next/link";
import { useSearchParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { Building2, Check, Plus, Users, X } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
  MyApplications,
  MyJobOffers,
  SavedJobs,
  useMyApplicationsCount,
} from '@/features/opportunities/components/Activities';
import { jobsQuery } from '@/features/opportunities/queries';
import {
  MyMissionWork,
  MyPublishedMissions,
  SavedMissions,
  useMissionActivityCounts,
} from '@/features/missions/components/Activities';

type ActivityTab =
  | 'participations'
  | 'candidatures'
  | 'publications'
  | 'equipes'
  | 'favoris';

const ACTIVITY_TABS: ActivityTab[] = ['participations', 'candidatures', 'publications', 'equipes', 'favoris'];

export function MyActivitiesWorkspace() {
  const requestedTab = useSearchParams().get('tab');
  const initialTab = ACTIVITY_TABS.find((t) => t === requestedTab) ?? 'participations';
  const {
    organizations,
    teams,
    teamInvitations,
    followedOrganizationIds,
    currentUserId,
    toggleFollowOrganization,
    respondToTeamInvitation,
    cancelSentInvitation,
  } = useOpportunitiesStore();

  // Onglet initial lu côté serveur (?tab=…) : même rendu au serveur et au client.
  const [activeTab, setActiveTab] = useState<ActivityTab>(initialTab);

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

  // Missions, offres d'emploi et candidatures : données réelles (les équipes restent la maquette jusqu'à la phase 4).
  const missionCounts = useMissionActivityCounts();
  const myApplicationsCount = useMyApplicationsCount();
  const myJobsCount = useInfiniteQuery(jobsQuery({ mine: true })).data?.pages[0]?.count ?? 0;
  const savedJobsCount = useInfiniteQuery(jobsQuery({ saved: true })).data?.pages[0]?.count ?? 0;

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

  const followedOrgs = organizations.filter((o) =>
    followedOrganizationIds.includes(o.id),
  );

  const tabs: { id: ActivityTab; label: string; count: number }[] = [
    {
      id: 'participations',
      label: 'Mes participations',
      count: missionCounts.participations,
    },
    {
      id: 'candidatures',
      label: 'Mes candidatures',
      count: myApplicationsCount,
    },
    {
      id: 'publications',
      label: 'Mes publications',
      count: missionCounts.publications + myJobsCount,
    },
    {
      id: 'equipes',
      label: 'Mes équipes',
      count: createdTeams.length + joinedTeams.length,
    },
    {
      id: 'favoris',
      label: 'Mes favoris',
      count: missionCounts.saved + savedJobsCount + followedOrgs.length,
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
        {activeTab === 'participations' && <MyMissionWork />}

        {/* 2. Mes candidatures */}
        {activeTab === 'candidatures' && <MyApplications />}

        {/* 3. Mes publications */}
        {activeTab === 'publications' && (
          <div className="space-y-6">
            <MyPublishedMissions />

            <MyJobOffers />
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
            <SavedMissions />

            <SavedJobs />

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
