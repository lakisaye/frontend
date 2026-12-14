import Link from "next/link";
import React from 'react';
import { Bookmark, Clock, CheckCircle2, Users, Lock, Globe } from 'lucide-react';
import type { ApiItem } from '@/data/sangisaData';

interface ApiCardProps {
  api: ApiItem;
}

const MONOGRAM_TONES: Record<ApiItem['monogramTone'], string> = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
  slate: 'bg-slate-100 text-slate-800 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

/**
 * Carte d'API inspirée des catalogues développeurs modernes (icône, titre, auteur, description, métriques tabulaires).
 */
export function ApiCard({ api }: ApiCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300">
      <div>
        {/* En-tête : icône monogramme + nom + auteur */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border font-display text-sm font-bold ${MONOGRAM_TONES[api.monogramTone]}`}
            >
              {api.monogram}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-semibold text-slate-900 group-hover:text-blue-700">
                <Link href={`/apis/${api.slug}`} className="focus:outline-none">
                  {api.name}
                </Link>
              </h3>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                Par <span className="font-medium text-slate-700">{api.ownerName}</span>
              </p>
            </div>
          </div>

          <Link
            href={`/apis/${api.slug}`}
            aria-label={api.saved ? 'API enregistrée' : 'Enregistrer cette API'}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
              api.saved
                ? 'border-orange-200 bg-orange-50 text-orange-600'
                : 'border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Description concise */}
        <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {api.description}
        </p>

        {/* Métadonnées techniques sans pilules */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="font-mono font-medium text-slate-700">{api.protocol}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            {api.visibility === 'Public' ? (
              <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            )}
            <span>{api.visibility}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{api.version}</span>
          <span aria-hidden="true">·</span>
          <span>{api.category}</span>
        </div>
      </div>

      {/* Pied de carte : métriques tabulaires */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500 tabular-nums">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1" title="Latence médiane">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="font-mono text-slate-700">{api.latency}</span>
          </span>
          <span className="inline-flex items-center gap-1" title="Disponibilité">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span className="font-mono text-slate-700">{api.uptime}</span>
          </span>
          <span className="inline-flex items-center gap-1" title="Développeurs abonnés">
            <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="font-mono text-slate-700">{api.subscribers}</span>
          </span>
        </div>

        <Link
          href={`/apis/${api.slug}`}
          className="whitespace-nowrap font-semibold text-blue-700 hover:underline"
        >
          Docs →
        </Link>
      </div>
    </article>
  );
}
