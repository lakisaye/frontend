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
import { JobCard, MissionCard } from '@/components/opportunities/OpportunityCards';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  computeProfileCompletion,
  filterAndSortJobs,
  filterAndSortMissions,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';

export function DiscoverOpportunitiesWorkspace() {
  const {
    missions,
    jobs,
    organizations,
    participations,
    applications,
    favoriteMissionIds,
    favoriteJobIds,
    followedOrganizationIds,
    profile,
    currentUserId,
    toggleFavoriteMission,
    toggleFavoriteJob,
    toggleFollowOrganization,
  } = useOpportunitiesStore();

  const [globalQuery, setGlobalQuery] = useState('');

  const completion = useMemo(() => computeProfileCompletion(profile), [profile]);

  const openMissions = useMemo(
    () => missions.filter((m) => m.status !== 'Brouillon'),
    [missions],
  );
  const publishedJobs = useMemo(
    () => jobs.filter((j) => j.status === 'Publiée'),
    [jobs],
  );

  const participatedIds = useMemo(
    () =>
      new Set(
        participations
          .filter((p) => p.userId === currentUserId)
          .map((p) => p.missionId),
      ),
    [participations, currentUserId],
  );

  const appliedJobIds = useMemo(
    () =>
      new Set(
        applications
          .filter((a) => a.applicantId === currentUserId)
          .map((a) => a.jobId),
      ),
    [applications, currentUserId],
  );

  const searchResults = useMemo(() => {
    const q = globalQuery.trim();
    if (!q) return null;
    const matchedMissions = filterAndSortMissions(missions, {
      query: q,
      category: 'all',
      skill: '',
      compensation: 'all',
      budgetRange: 'all',
      location: '',
      workMode: 'all',
      participationMode: 'all',
      sortBy: 'relevance',
      userSkills: profile.skills,
    });
    const matchedJobs = filterAndSortJobs(jobs, {
      query: q,
      contractType: 'all',
      domain: 'all',
      skill: '',
      experience: 'all',
      location: '',
      salaryMin: 'all',
      workMode: 'all',
      sortBy: 'relevance',
      userSkills: profile.skills,
    });
    return { matchedMissions, matchedJobs };
  }, [globalQuery, missions, jobs, profile.skills]);

  const recentMissions = useMemo(
    () =>
      [...openMissions]
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
        .slice(0, 3),
    [openMissions],
  );

  const popularMissions = useMemo(
    () =>
      [...openMissions]
        .sort(
          (a, b) =>
            b.participantsCount - a.participantsCount ||
            b.popularityScore - a.popularityScore,
        )
        .slice(0, 3),
    [openMissions],
  );

  const recentJobs = useMemo(
    () =>
      [...publishedJobs]
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
        .slice(0, 3),
    [publishedJobs],
  );

  const suggestedMissions = useMemo(
    () =>
      filterAndSortMissions(missions, {
        query: '',
        category: 'all',
        skill: '',
        compensation: 'all',
        budgetRange: 'all',
        location: '',
        workMode: 'all',
        participationMode: 'all',
        sortBy: 'relevance',
        userSkills: profile.skills,
      }).slice(0, 2),
    [missions, profile.skills],
  );

  const suggestedJobs = useMemo(
    () =>
      filterAndSortJobs(jobs, {
        query: '',
        contractType: 'all',
        domain: 'all',
        skill: '',
        experience: 'all',
        location: '',
        salaryMin: 'all',
        workMode: 'all',
        sortBy: 'relevance',
        userSkills: profile.skills,
      }).slice(0, 2),
    [jobs, profile.skills],
  );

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
                  <span>Explorer les missions ({openMissions.length})</span>
                </Link>
                <Link
                  href="/opportunites/emplois"
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Voir les offres d’emploi ({publishedJobs.length})</span>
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
                {openMissions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Offres d’emploi ouvertes</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {publishedJobs.length}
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
                {participations.length + applications.length}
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
                          isFavorite={favoriteMissionIds.includes(m.id)}
                          onToggleFavorite={toggleFavoriteMission}
                          hasParticipated={participatedIds.has(m.id)}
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
                        <JobCard
                          key={j.id}
                          job={j}
                          isFavorite={favoriteJobIds.includes(j.id)}
                          onToggleFavorite={toggleFavoriteJob}
                          hasApplied={appliedJobIds.has(j.id)}
                        />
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
                isFavorite={favoriteMissionIds.includes(m.id)}
                onToggleFavorite={toggleFavoriteMission}
                hasParticipated={participatedIds.has(m.id)}
              />
            ))}
            {suggestedJobs.map((j) => (
              <JobCard
                key={`sug-j-${j.id}`}
                job={j}
                isFavorite={favoriteJobIds.includes(j.id)}
                onToggleFavorite={toggleFavoriteJob}
                hasApplied={appliedJobIds.has(j.id)}
              />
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
                isFavorite={favoriteMissionIds.includes(m.id)}
                onToggleFavorite={toggleFavoriteMission}
                hasParticipated={participatedIds.has(m.id)}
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
              <JobCard
                key={j.id}
                job={j}
                isFavorite={favoriteJobIds.includes(j.id)}
                onToggleFavorite={toggleFavoriteJob}
                hasApplied={appliedJobIds.has(j.id)}
              />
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
                      <span className="font-semibold text-blue-700">{m.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{m.participationMode}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">
                        {m.participantsCount} participants
                      </span>
                    </p>
                    <Link
                      href={`/opportunites/missions/${m.id}`}
                      className="mt-1 block truncate font-display text-sm font-bold text-slate-900 hover:text-blue-700"
                    >
                      {m.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {m.creatorName} · {m.budgetLabel}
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
                const orgOpenJobs = publishedJobs.filter(
                  (j) => j.organizationId === org.id,
                ).length;
                const orgOpenMissions = openMissions.filter(
                  (m) => m.organizationId === org.id,
                ).length;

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
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                          {orgOpenJobs} offre(s) · {orgOpenMissions} mission(s)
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
