'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Flame,
  Rocket,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { useInfiniteQuery } from '@tanstack/react-query';
import { MissionCard, useToggleMissionSave } from '@/features/missions';
import { useMissionActivityCounts } from '@/features/missions/components/Activities';
import { missionsQuery } from '@/features/missions/queries';
import { formatCompensation } from '@/features/missions/constants';
import { useMyApplicationsCount } from '@/features/opportunities/components/Activities';
import { useSession } from '@/features/auth/components/SessionProvider';
import { JobCard } from '@/features/opportunities';
import { useDebounced, useToggleSave } from '@/features/opportunities/hooks';
import { jobsQuery } from '@/features/opportunities/queries';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import { computeProfileCompletion } from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';

export function DiscoverOpportunitiesWorkspace() {
  const {
    organizations,
    followedOrganizationIds,
    profile,
    toggleFollowOrganization,
  } = useOpportunitiesStore();

  const [globalQuery, setGlobalQuery] = useState('');
  const { status } = useSession();
  const { toggle: toggleSaveJob } = useToggleSave();
  const { toggle: toggleSaveMission } = useToggleMissionSave();

  // Offres d'emploi et missions : données réelles.
  const recentJobsQuery = useInfiniteQuery(jobsQuery({ sort: 'recent' }));
  const suggestedJobsQuery = useInfiniteQuery({
    ...jobsQuery({ sort: 'relevance' }),
    enabled: status === 'authenticated',
  });
  const jobSearch = useDebounced(globalQuery.trim());
  const searchedJobsQuery = useInfiniteQuery({
    ...jobsQuery({ search: jobSearch }),
    enabled: jobSearch.length > 0,
  });
  const openJobsCount = recentJobsQuery.data?.pages[0]?.count ?? 0;
  const recentJobs = recentJobsQuery.data?.pages[0]?.results.slice(0, 3) ?? [];
  const suggestedJobs = suggestedJobsQuery.data?.pages[0]?.results.slice(0, 2) ?? [];
  const searchedJobsData = searchedJobsQuery.data;

  const completion = useMemo(() => computeProfileCompletion(profile), [profile]);

  const recentMissionsQuery = useInfiniteQuery(missionsQuery({ sort: 'recent' }));
  const suggestedMissionsQuery = useInfiniteQuery({
    ...missionsQuery({ sort: 'relevance' }),
    enabled: status === 'authenticated',
  });
  const searchedMissionsQuery = useInfiniteQuery({
    ...missionsQuery({ search: jobSearch }),
    enabled: jobSearch.length > 0,
  });
  const openMissionsCount = recentMissionsQuery.data?.pages[0]?.count ?? 0;
  const recentMissionPage = recentMissionsQuery.data?.pages[0]?.results;
  const recentMissions = recentMissionPage?.slice(0, 3) ?? [];
  const popularMissions = [...(recentMissionPage ?? [])]
    .sort((a, b) => b.proposals_count - a.proposals_count)
    .slice(0, 3);
  const suggestedMissions = suggestedMissionsQuery.data?.pages[0]?.results.slice(0, 2) ?? [];
  const missionCounts = useMissionActivityCounts();
  const applicationsCount = useMyApplicationsCount();

  const searchResults = jobSearch
    ? {
        matchedMissions: searchedMissionsQuery.data?.pages[0]?.results ?? [],
        matchedJobs: searchedJobsData?.pages[0]?.results ?? [],
      }
    : null;

  return (
    <OpportunitiesShell activeSection="discover">
      <div className="space-y-8">
        {/* En-tête de découverte & Recherche globale */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-blue-700">
                Missions & Emplois · Marchés professionnels Sangisa
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Découvrir des missions, emplois et collaborations
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Accédez aux offres d’emploi des organisations qui recrutent, relevez des
                défis techniques ou prestations rémunérées, et constituez des équipes
                pluridisciplinaires.
              </p>

              {/* Barre de recherche globale */}
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={globalQuery}
                    onChange={(e) => setGlobalQuery(e.target.value)}
                    placeholder="Rechercher un poste, une mission, une compétence ou une organisation..."
                    aria-label="Recherche globale Missions et Emplois"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                {globalQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setGlobalQuery('')}
                    className="whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Effacer
                  </button>
                )}
              </div>

              {/* Raccourcis directs vers Missions, Emplois et Collaborations */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/opportunites/missions"
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Explorer les missions ({openMissionsCount})</span>
                </Link>
                <Link
                  href="/opportunites/emplois"
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Voir les offres d’emploi ({openJobsCount})</span>
                </Link>
                <Link
                  href="/opportunites/equipes"
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Collaborations & Équipes</span>
                </Link>
              </div>
            </div>

            {/* Bloc de complétion du profil professionnel */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Complétion du profil professionnel
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {profile.fullName} · {profile.profession}
                  </p>
                </div>
                <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                  {completion.percentage}%
                </span>
              </div>

              <div
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={completion.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Complétion du profil professionnel"
              >
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>

              {completion.missingItems.length > 0 ? (
                <p className="mt-3 text-xs text-slate-600">
                  À compléter : {completion.missingItems.slice(0, 2).join(', ')}
                </p>
              ) : (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Profil complet et prêt pour candidatures et missions
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {completion.completedChecks}/{completion.totalChecks} rubriques validées
                </span>
                <Link
                  href="/opportunites/profil"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <span>Gérer mon profil</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Statistiques générales en ligne pleine largeur */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">Missions actives</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {openMissionsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Offres d’emploi ouvertes</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {openJobsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Organisations partenaires</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {organizations.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Participations & candidatures</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {missionCounts.participations + applicationsCount}
              </p>
            </div>
          </div>
        </section>

        {/* Résultats instantanés si recherche globale saisie */}
        {searchResults && (
          <section className="rounded-2xl border border-blue-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Résultats pour « {globalQuery.trim()} »
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {searchResults.matchedMissions.length} mission(s) ·{' '}
                {searchResults.matchedJobs.length} offre(s)
              </span>
            </div>

            {searchResults.matchedMissions.length === 0 &&
            searchResults.matchedJobs.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                Aucun résultat correspondant. Essayez un autre mot-clé ou parcourez les
                catalogues complets.
              </p>
            ) : (
              <div className="mt-5 space-y-6">
                {searchResults.matchedMissions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-700">
                      Missions correspondantes
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {searchResults.matchedMissions.slice(0, 3).map((m) => (
                        <MissionCard
                          key={m.id}
                          mission={m}
                          onToggleSave={toggleSaveMission}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.matchedJobs.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-700">
                      Offres d’emploi correspondantes
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {searchResults.matchedJobs.slice(0, 3).map((j) => (
                        <JobCard key={j.id} job={j} onToggleSave={toggleSaveJob} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Suggestions d'opportunités personnalisées */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Suggestions pour votre profil</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Sélectionnées selon vos compétences : {profile.skills.slice(0, 4).join(' · ')}
              </p>
            </div>
            <Link
              href="/opportunites/activites"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <span>Suivre mes activités</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {suggestedMissions.map((m) => (
              <MissionCard
                key={`sug-m-${m.id}`}
                mission={m}
                onToggleSave={toggleSaveMission}
              />
            ))}
            {suggestedJobs.map((j) => (
              <JobCard key={`sug-j-${j.id}`} job={j} onToggleSave={toggleSaveJob} />
            ))}
          </div>
        </section>

        {/* Missions récemment publiées */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Compass className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Missions récemment publiées</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Défis, prestations professionnelles, collaborations et bénévolat
              </p>
            </div>
            <Link
              href="/opportunites/missions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <span>Toutes les missions</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentMissions.map((m) => (
              <MissionCard
                key={m.id}
                mission={m}
                onToggleSave={toggleSaveMission}
              />
            ))}
          </div>
        </section>

        {/* Offres d'emploi récentes */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Briefcase className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Offres d’emploi récentes</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Postes ouverts en CDI, CDD, stage, freelance et consultant
              </p>
            </div>
            <Link
              href="/opportunites/emplois"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <span>Toutes les offres</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentJobs.map((j) => (
              <JobCard key={j.id} job={j} onToggleSave={toggleSaveJob} />
            ))}
          </div>
        </section>

        {/* Missions populaires & Organisations qui recrutent */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Flame className="h-4 w-4 text-orange-600" aria-hidden="true" />
                <span>Missions populaires</span>
              </h2>
              <Link
                href="/opportunites/missions"
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Classer par popularité
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {popularMissions.map((m) => (
                <div
                  key={`pop-${m.id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">
                      <span className="font-semibold text-blue-700">{m.category_label}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{m.mode_label}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">
                        {m.proposals_count} proposition{m.proposals_count > 1 ? 's' : ''}
                      </span>
                    </p>
                    <Link
                      href={`/opportunites/missions/${m.id}`}
                      className="mt-1 block truncate font-display text-sm font-bold text-slate-900 hover:text-blue-700"
                    >
                      {m.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {m.publisher.name} · {formatCompensation(m)}
                    </p>
                  </div>
                  <Link
                    href={`/opportunites/missions/${m.id}`}
                    className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-700"
                  >
                    Consulter
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Building2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Organisations qui recrutent</span>
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {organizations.length} actives
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {organizations.map((org) => {
                const isFollowed = followedOrganizationIds.includes(org.id);

                return (
                  <div
                    key={org.id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        initials={org.monogram}
                        name={org.name}
                        tone={org.tone}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {org.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {org.sector} · {org.location}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFollowOrganization(org.id, org.name)}
                      className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isFollowed
                          ? 'border border-blue-200 bg-blue-50 text-blue-700'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isFollowed ? 'Suivie' : 'Suivre'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </OpportunitiesShell>
  );
}
