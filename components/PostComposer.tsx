'use client';

import React, { useState } from 'react';
import {
  Check,
  Code2,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Send,
  Webhook,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { API_CATALOG, CURRENT_USER, type PostItem } from '@/data/sangisaData';

type ComposerType = PostItem['type'];
type AttachmentPanel = 'none' | 'code' | 'api' | 'project' | 'image';

interface PostComposerProps {
  onPublish?: (post: PostItem) => void;
}

const POST_TYPES: { id: ComposerType; label: string; placeholder: string }[] = [
  {
    id: 'classic',
    label: 'Publication libre',
    placeholder:
      'Partagez un retour technique, une avancée produit ou une ressource utile à la communauté...',
  },
  {
    id: 'code',
    label: 'Extrait de code',
    placeholder:
      'Décrivez le contexte de votre extrait de code (astuce, middleware, optimisation SQL, hook)...',
  },
  {
    id: 'api',
    label: 'Annonce API',
    placeholder:
      'Annoncez une nouvelle version, un endpoint ou une amélioration de latence sur votre API...',
  },
  {
    id: 'project',
    label: 'Projet',
    placeholder:
      'Présentez votre projet, son architecture ou recherchez des contributeurs sur Sangisa...',
  },
  {
    id: 'question',
    label: 'Question',
    placeholder:
      'Posez une question technique précise (stack, sécurité, schéma OpenAPI, déploiement)...',
  },
];

const TYPE_LABELS: Record<ComposerType, string> = {
  classic: 'Publication',
  code: 'Extrait technique',
  api: 'Annonce API',
  project: 'Projet',
  question: 'Question technique',
};

const VISUAL_PRESETS = [
  'Schéma architecture API & Webhooks',
  'Benchmark latence p95 (42 ms)',
  'Capture interface & flux utilisateur',
];

/**
 * Zone interactive de rédaction d'une publication (libre, code, API, projet ou question).
 */
export function PostComposer({ onPublish }: PostComposerProps) {
  const [postType, setPostType] = useState<ComposerType>('classic');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [activeAttachment, setActiveAttachment] = useState<AttachmentPanel>('none');

  // Champs extrait de code
  const [codeFilename, setCodeFilename] = useState('handler.ts');
  const [codeLanguage, setCodeLanguage] = useState('TypeScript');
  const [codeBody, setCodeBody] = useState('');

  // Champs API liée
  const [selectedApiSlug, setSelectedApiSlug] = useState(API_CATALOG[0]?.slug ?? '');

  // Champs projet
  const [projectName, setProjectName] = useState('');
  const [projectStack, setProjectStack] = useState('Next.js · TypeScript');
  const [projectStatus, setProjectStatus] = useState('En cours');
  const [projectSummary, setProjectSummary] = useState('');

  // Champ visuel simulé
  const [visualPreset, setVisualPreset] = useState<string>(VISUAL_PRESETS[0]);
  const [publishedFeedback, setPublishedFeedback] = useState(false);

  const currentTypeConfig =
    POST_TYPES.find((item) => item.id === postType) ?? POST_TYPES[0];

  const handleSelectType = (nextType: ComposerType) => {
    setPostType(nextType);
    if (nextType === 'code') setActiveAttachment('code');
    else if (nextType === 'api') setActiveAttachment('api');
    else if (nextType === 'project') setActiveAttachment('project');
    else if (activeAttachment !== 'image') setActiveAttachment('none');
  };

  const toggleAttachment = (panel: AttachmentPanel) => {
    setActiveAttachment((prev) => (prev === panel ? 'none' : panel));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    const parsedTags = tagsInput
      .split(/[,#\s]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 5);

    const fallbackTags =
      postType === 'api'
        ? ['OpenAPI', 'REST']
        : postType === 'code'
          ? [codeLanguage, 'CleanCode']
          : postType === 'project'
            ? ['OpenSource', 'BuildInPublic']
            : ['Sangisa', 'Dev'];

    const linkedApi =
      activeAttachment === 'api'
        ? API_CATALOG.find((a) => a.slug === selectedApiSlug)
        : undefined;

    const newPost: PostItem = {
      id: `post-${Date.now()}`,
      type: postType,
      typeLabel: TYPE_LABELS[postType],
      author: CURRENT_USER,
      publishedAt: 'À l’instant',
      content:
        activeAttachment === 'image'
          ? `${trimmed} [Illustration jointe : ${visualPreset}]`
          : trimmed,
      tags: parsedTags.length > 0 ? parsedTags : fallbackTags,
      codeSnippet:
        activeAttachment === 'code' && codeBody.trim()
          ? {
              filename: codeFilename.trim() || 'snippet.ts',
              language: codeLanguage,
              code: codeBody.trim(),
            }
          : undefined,
      embeddedApi: linkedApi
        ? {
            slug: linkedApi.slug,
            name: linkedApi.name,
            protocol: linkedApi.protocol,
            version: linkedApi.version,
            visibility: linkedApi.visibility,
            baseUrl: linkedApi.baseUrl,
            description: linkedApi.description,
          }
        : undefined,
      embeddedProject:
        activeAttachment === 'project' && projectName.trim()
          ? {
              name: projectName.trim(),
              stack: projectStack.trim() || 'TypeScript',
              status: projectStatus,
              summary:
                projectSummary.trim() ||
                'Projet partagé depuis le fil d’actualité Sangisa.',
              githubUrl: `github.com/jonaskab/${projectName
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')}`,
            }
          : undefined,
      likes: 0,
      comments: 0,
      shares: 0,
      saved: false,
    };

    onPublish?.(newPost);

    // Reset du formulaire
    setContent('');
    setTagsInput('');
    setCodeBody('');
    setProjectName('');
    setProjectSummary('');
    setActiveAttachment('none');
    setPostType('classic');
    setPublishedFeedback(true);
    setTimeout(() => setPublishedFeedback(false), 2500);
  };

  const canPublish = content.trim().length > 0;

  return (
    <section
      id="composer"
      aria-label="Créer une publication"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <form onSubmit={handleSubmit}>
        {/* Sélecteur interactif du type de publication */}
        <div className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-slate-100 pb-3 text-xs font-medium">
          {POST_TYPES.map((item) => {
            const isActive = postType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectType(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 transition-colors ${
                  isActive
                    ? 'bg-blue-50 font-semibold text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Zone de saisie principale */}
        <div className="flex items-start gap-3.5">
          <Avatar
            initials={CURRENT_USER.initials}
            name={CURRENT_USER.name}
            tone={CURRENT_USER.avatarTone}
            size="md"
          />
          <div className="flex-1 space-y-2.5">
            <label htmlFor="sangisa-composer-input" className="sr-only">
              Que construisez-vous aujourd&apos;hui ?
            </label>
            <textarea
              id="sangisa-composer-input"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={currentTypeConfig.placeholder}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Tags (ex: TypeScript, OpenAPI, DjangoREST)"
              aria-label="Tags de la publication"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Panneau d'attachement : Extrait de code */}
        {activeAttachment === 'code' && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Joindre un extrait de code
              </span>
              <button
                type="button"
                onClick={() => setActiveAttachment('none')}
                aria-label="Fermer l'extrait de code"
                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={codeFilename}
                onChange={(e) => setCodeFilename(e.target.value)}
                placeholder="Nom du fichier (ex: auth_guard.py)"
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
              />
              <select
                value={codeLanguage}
                onChange={(e) => setCodeLanguage(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value="TypeScript">TypeScript</option>
                <option value="Python">Python</option>
                <option value="Go">Go</option>
                <option value="Rust">Rust</option>
                <option value="SQL">SQL</option>
              </select>
            </div>
            <textarea
              rows={4}
              value={codeBody}
              onChange={(e) => setCodeBody(e.target.value)}
              placeholder="Collez votre extrait de code ici..."
              className="w-full rounded-md border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none"
            />
          </div>
        )}

        {/* Panneau d'attachement : Lier une API */}
        {activeAttachment === 'api' && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Associer une API du catalogue Sangisa
              </span>
              <button
                type="button"
                onClick={() => setActiveAttachment('none')}
                aria-label="Fermer la sélection d'API"
                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <select
              value={selectedApiSlug}
              onChange={(e) => setSelectedApiSlug(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              {API_CATALOG.map((api) => (
                <option key={api.slug} value={api.slug}>
                  {api.name} ({api.protocol} · {api.version})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Panneau d'attachement : Projet */}
        {activeAttachment === 'project' && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Associer un projet technique
              </span>
              <button
                type="button"
                onClick={() => setActiveAttachment('none')}
                aria-label="Fermer les détails du projet"
                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Nom du projet"
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none sm:col-span-1"
              />
              <input
                type="text"
                value={projectStack}
                onChange={(e) => setProjectStack(e.target.value)}
                placeholder="Stack (ex: Next.js · Go)"
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none sm:col-span-1"
              />
              <select
                value={projectStatus}
                onChange={(e) => setProjectStatus(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none sm:col-span-1"
              >
                <option value="En cours">En cours</option>
                <option value="Terminé">Terminé</option>
                <option value="Recherche contributeurs">Recherche contributeurs</option>
              </select>
            </div>
            <input
              type="text"
              value={projectSummary}
              onChange={(e) => setProjectSummary(e.target.value)}
              placeholder="Résumé court du projet..."
              className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
            />
          </div>
        )}

        {/* Panneau d'attachement : Visuel technique */}
        {activeAttachment === 'image' && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Joindre un aperçu technique (simulation)
              </span>
              <button
                type="button"
                onClick={() => setActiveAttachment('none')}
                aria-label="Fermer l'aperçu visuel"
                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {VISUAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setVisualPreset(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    visualPreset === preset
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Actions d'attachement et bouton publier */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => toggleAttachment('code')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${
                activeAttachment === 'code'
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Code2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Code</span>
            </button>
            <button
              type="button"
              onClick={() => toggleAttachment('api')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${
                activeAttachment === 'api'
                  ? 'bg-orange-50 text-orange-700 font-semibold'
                  : 'hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Webhook className="h-4 w-4 text-orange-600" aria-hidden="true" />
              <span>Lier une API</span>
            </button>
            <button
              type="button"
              onClick={() => toggleAttachment('project')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${
                activeAttachment === 'project'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Layers className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Projet</span>
            </button>
            <button
              type="button"
              onClick={() => toggleAttachment('image')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${
                activeAttachment === 'image'
                  ? 'bg-slate-200 text-slate-900 font-semibold'
                  : 'hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Image</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectType('question')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${
                postType === 'question'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <HelpCircle className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>Question</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {publishedFeedback && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Publié
              </span>
            )}
            <button
              type="submit"
              disabled={!canPublish}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publier</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
