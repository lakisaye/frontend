'use client';

import Link from "next/link";
import { useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Building2, Plus, Users } from 'lucide-react';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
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
import { TeamsPanel, useTeamCount } from '@/features/missions';
import { FollowButton, OrganizationLogo, organizationsQuery } from '@/features/organizations';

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

  // Missions, équipes, offres d'emploi, candidatures et organisations suivies : données réelles.
  const missionCounts = useMissionActivityCounts();
  const myApplicationsCount = useMyApplicationsCount();
  const myJobsCount = useInfiniteQuery(jobsQuery({ mine: true })).data?.pages[0]?.count ?? 0;
  const savedJobsCount = useInfiniteQuery(jobsQuery({ saved: true })).data?.pages[0]?.count ?? 0;

  const teamCount = useTeamCount();

  const followedQuery = useInfiniteQuery(organizationsQuery({ followed: true }));
  const followedOrgs = followedQuery.data?.pages.flatMap((p) => p.results) ?? [];
  const followedCount = followedQuery.data?.pages[0]?.count ?? 0;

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
      count: teamCount,
    },
    {
      id: 'favoris',
      label: 'Mes favoris',
      count: missionCounts.saved + savedJobsCount + followedCount,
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
            <TeamsPanel />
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
                <span>Organisations suivies ({followedCount})</span>
              </h2>
              {followedOrgs.length === 0 ? (
                <p className="surface mt-3 p-5 text-sm text-slate-600">
                  Suivez une organisation depuis sa page ou depuis{' '}
                  <Link href="/opportunites" className="font-semibold text-blue-700 hover:underline">Découvrir</Link>{' '}
                  pour être prévenu de ses nouvelles offres.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {followedOrgs.map((org) => (
                    <div key={org.id} className="surface flex items-center justify-between gap-3 p-4">
                      <Link href={`/organizations/${org.slug}`} className="flex min-w-0 items-center gap-3">
                        <OrganizationLogo name={org.name} src={org.logo} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900 hover:text-blue-700">{org.name}</p>
                          <p className="truncate text-[11px] text-slate-500">
                            {org.open_jobs_count > 0
                              ? `${org.open_jobs_count} offre${org.open_jobs_count > 1 ? 's' : ''} ouverte${org.open_jobs_count > 1 ? 's' : ''}`
                              : org.kind_label}
                          </p>
                        </div>
                      </Link>
                      <FollowButton organization={org} compact />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </OpportunitiesShell>
  );
}
