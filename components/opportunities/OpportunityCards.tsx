'use client';

import Link from "next/link";
import React from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Calendar,
  MapPin,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { formatShortDate } from '@/components/opportunities/opportunitiesService';
import type { JobOffer, Mission } from '@/types/opportunities';

interface MissionCardProps {
  mission: Mission;
  isFavorite: boolean;
  onToggleFavorite: (missionId: string, title: string) => void;
  hasParticipated?: boolean;
}

export function MissionCard({
  mission,
  isFavorite,
  onToggleFavorite,
  hasParticipated = false,
}: MissionCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div>
        {/* Kicker métadonnées épuré sans pastilles */}
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-slate-500">
            <span className="text-blue-700 font-semibold">{mission.category}</span>
            <span aria-hidden="true"> · </span>
            <span>{mission.participationMode}</span>
            <span aria-hidden="true"> · </span>
            <span>{mission.workMode}</span>
          </p>
          <button
            type="button"
            onClick={() => onToggleFavorite(mission.id, mission.title)}
            aria-label={
              isFavorite
                ? `Retirer « ${mission.title} » des favoris`
                : `Ajouter « ${mission.title} » aux favoris`
            }
            aria-pressed={isFavorite}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isFavorite
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Bookmark
              className="h-4 w-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Titre & Créateur */}
        <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900">
          <Link
            href={`/opportunites/missions/${mission.id}`}
            className="hover:text-blue-700 transition-colors"
          >
            {mission.title}
          </Link>
        </h3>

        <div className="mt-3 flex items-center gap-2.5">
          <Avatar
            initials={mission.creatorInitials}
            name={mission.creatorName}
            tone={mission.creatorTone}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-800">
              {mission.creatorName}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {mission.organizationName ? `${mission.organizationName} · ` : ''}
              {mission.domain}
            </p>
          </div>
        </div>

        {/* Description courte */}
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {mission.shortDescription}
        </p>

        {/* Compétences en texte typographique propre */}
        <p className="mt-3 truncate text-[11px] font-medium text-slate-500">
          Compétences :{' '}
          <span className="text-slate-700">
            {mission.skills.slice(0, 4).join(' · ')}
            {mission.skills.length > 4 ? ` +${mission.skills.length - 4}` : ''}
          </span>
        </p>
      </div>

      {/* Bloc rémunération, localisation, participants & actions */}
      <div className="mt-4 border-t border-slate-100 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="text-[11px] text-slate-500">{mission.compensationModel}</span>
            <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {mission.budgetLabel}
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
              {mission.location}
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {mission.participantsCount} participant{mission.participantsCount > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Limite : {formatShortDate(mission.participationDeadline)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Publiée le {formatShortDate(mission.publishedAt)}
          </span>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          {hasParticipated ? (
            <span className="text-[11px] font-semibold text-emerald-700">
              Participation active
            </span>
          ) : (
            <span className="text-[11px] font-medium text-slate-500">
              Statut : {mission.status}
            </span>
          )}
          <Link
            href={`/opportunites/missions/${mission.id}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>Consulter la mission</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

interface JobCardProps {
  job: JobOffer;
  isFavorite: boolean;
  onToggleFavorite: (jobId: string, title: string) => void;
  hasApplied?: boolean;
}

export function JobCard({
  job,
  isFavorite,
  onToggleFavorite,
  hasApplied = false,
}: JobCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              initials={job.organizationMonogram}
              name={job.organizationName}
              tone={job.organizationTone}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800">
                {job.organizationName}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                <span>{job.contractType}</span>
                <span aria-hidden="true"> · </span>
                <span>{job.workMode}</span>
                <span aria-hidden="true"> · </span>
                <span>{job.domain}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(job.id, job.title)}
            aria-label={
              isFavorite
                ? `Retirer « ${job.title} » des favoris`
                : `Ajouter « ${job.title} » aux favoris`
            }
            aria-pressed={isFavorite}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isFavorite
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Bookmark
              className="h-4 w-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        <h3 className="mt-3 font-display text-base font-bold leading-snug text-slate-900">
          <Link
            href={`/opportunites/emplois/${job.id}`}
            className="hover:text-blue-700 transition-colors"
          >
            {job.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {job.shortSummary}
        </p>

        <p className="mt-3 truncate text-[11px] font-medium text-slate-500">
          Compétences :{' '}
          <span className="text-slate-700">
            {job.requiredSkills.slice(0, 4).join(' · ')}
            {job.requiredSkills.length > 4 ? ` +${job.requiredSkills.length - 4}` : ''}
          </span>
        </p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="text-[11px] text-slate-500">Rémunération</span>
            <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {job.salaryRangeLabel || 'Selon profil'}
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
              {job.location}
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Expérience : {job.experienceRequired}
          </span>
          <span>
            Publiée {formatShortDate(job.publishedAt)} · Clôture{' '}
            {formatShortDate(job.deadline)}
          </span>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          {hasApplied ? (
            <span className="text-[11px] font-semibold text-emerald-700">
              Candidature envoyée
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {job.applicantsCount} candidature{job.applicantsCount > 1 ? 's' : ''}
            </span>
          )}

          <Link
            href={`/opportunites/emplois/${job.id}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>Consulter</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
