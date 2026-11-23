'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { loadAuthDraft, navigateTo } from '@/components/auth/authHelpers';

const TECH_STACK_CHOICES = [
  'Python',
  'Django REST',
  'FastAPI',
  'TypeScript',
  'Next.js',
  'React',
  'PostgreSQL',
  'Go',
  'Flutter',
  'Docker',
  'OpenAPI 3.1',
  'GraphQL',
];

const STARTER_COLLECTIVES = [
  {
    id: 'col-py',
    name: 'Python Developers',
    description: 'Entraide Python, typage strict et architectures backend.',
  },
  {
    id: 'col-drf',
    name: 'Django Developers',
    description: 'ORM, Django REST Framework, sécurité et OpenAPI.',
  },
  {
    id: 'col-next',
    name: 'Next.js & TypeScript',
    description: 'App Router, performances web et SDK typés.',
  },
  {
    id: 'col-sec',
    name: 'Cybersécurité & OAuth2',
    description: 'Audit OWASP API, JWT, mTLS et webhooks signés.',
  },
];

/**
 * Page Onboarding (/onboarding) — Configuration guidée en 3 étapes après inscription.
 */
export default function OnboardingPage() {
  const draft = useMemo(() => loadAuthDraft(), []);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([
    'Python',
    'Django REST',
    'TypeScript',
  ]);
  const [joinedCollectives, setJoinedCollectives] = useState<string[]>([
    'col-py',
    'col-drf',
  ]);

  const toggleTech = (tech: string) => {
    setSelectedTechs((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech],
    );
  };

  const toggleCollective = (id: string) => {
    setJoinedCollectives((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  return (
    <AuthShell
      activePath="/onboarding"
      asideTitle="Bienvenue sur Sangisa !"
      asideSubtitle="Prenez un instant pour vous présenter aux autres membres et rejoindre les groupes qui correspondent à vos centres d'intérêt."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        {/* Barre de progression 3 étapes */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 tabular-nums">
              Étape {step} sur 3
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
              {step === 1 && 'Identité & Présentation'}
              {step === 2 && 'Langages & Technologies'}
              {step === 3 && 'Collectifs technologiques'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-2 w-8 rounded-full transition-colors ${
                  step >= idx ? 'bg-blue-700' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ÉTAPE 1 : IDENTITÉ */}
        {step === 1 && (
          <div className="mt-5 space-y-4">
            <p className="text-xs text-slate-600">
              Profil en cours de création pour{' '}
              <strong className="font-semibold text-slate-900">
                {draft.fullName || 'Développeur Sangisa'}
              </strong>{' '}
              ({draft.handle || '@dev_sangisa'}).
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="onb-org"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Organisation / Studio <span className="text-slate-400">(facultatif)</span>
                </label>
                <input
                  id="onb-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Ex: KivuTech Labs"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-loc"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Localisation <span className="text-slate-400">(facultative)</span>
                </label>
                <div className="relative mt-1.5">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="onb-loc"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: Kinshasa, Dakar, Remote"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="onb-bio"
                className="block text-xs font-semibold text-slate-700"
              >
                Présentation personnelle
              </label>
              <textarea
                id="onb-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Décrivez vos domaines d'expertise, API maintenues ou projets en cours..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <span>Continuer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : TECHNOLOGIES */}
        {step === 2 && (
          <div className="mt-5 space-y-5">
            <p className="text-xs leading-relaxed text-slate-600">
              Sélectionnez les langages et frameworks affichés sur votre portfolio public
              et utilisés pour personnaliser votre fil d&apos;actualité.
            </p>

            <div className="flex flex-wrap gap-2">
              {TECH_STACK_CHOICES.map((tech) => {
                const selected = selectedTechs.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{tech}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Précédent</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <span>Continuer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : COLLECTIFS */}
        {step === 3 && (
          <div className="mt-5 space-y-5">
            <p className="text-xs leading-relaxed text-slate-600">
              Rejoignez dès maintenant des collectifs pour poser vos questions et accéder
              aux ressources techniques.
            </p>

            <div className="space-y-2.5">
              {STARTER_COLLECTIVES.map((col) => {
                const joined = joinedCollectives.includes(col.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => toggleCollective(col.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      joined
                        ? 'border-blue-700 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-display text-sm font-semibold text-slate-900">
                        {col.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{col.description}</p>
                    </div>
                    <span
                      className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-semibold ${
                        joined
                          ? 'bg-blue-700 text-white'
                          : 'border border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {joined ? 'Rejoint' : 'Rejoindre'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Précédent</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/home')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Terminer et ouvrir Sangisa</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
