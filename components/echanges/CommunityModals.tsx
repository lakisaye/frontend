'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  RefreshCw,
  Shield,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import {
  EXCHANGE_CATEGORIES,
  type CommunityCategorySlug,
  type ExchangeCommunity,
  type ExchangeMember,
  type MemberRole,
  type PrivateConversation,
} from '@/data/echangesData';
import {
  COMMUNITY_TONE_CLASSES,
  getThemeTokens,
  type ExchangeTheme,
} from '@/components/echanges/echangesTheme';
import { ChannelIcon } from '@/components/echanges/ChannelIcon';

type Tone = ExchangeCommunity['tone'];
const TONES: Tone[] = ['blue', 'orange', 'emerald', 'indigo', 'slate'];

/* ------------------------------------------------------------------ */
/* 1. MODALE CRÉATION DE COMMUNAUTÉ                                   */
/* ------------------------------------------------------------------ */
interface CreateCommunityModalProps {
  theme: ExchangeTheme;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    monogram: string;
    tone: Tone;
    description: string;
    category: CommunityCategorySlug;
    visibility: 'Public' | 'Privé';
  }) => void;
}

export function CreateCommunityModal({
  theme,
  onClose,
  onCreate,
}: CreateCommunityModalProps) {
  const t = getThemeTokens(theme);
  const [name, setName] = useState('');
  const [monogram, setMonogram] = useState('');
  const [tone, setTone] = useState<Tone>('blue');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CommunityCategorySlug>('Développement web');
  const [visibility, setVisibility] = useState<'Public' | 'Privé'>('Public');

  const computedMonogram =
    monogram.trim().toUpperCase().slice(0, 2) ||
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') ||
    'SG';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-community-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${t.modalBg}`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="create-community-title" className="font-display text-lg font-bold">
              Créer une communauté
            </h2>
            <p className={`mt-0.5 text-xs ${t.textMuted}`}>
              Configurez votre communauté avec ses premiers salons par défaut.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className={`rounded-lg p-1.5 ${t.textMuted} ${t.hoverRow}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onCreate({
              name: name.trim(),
              monogram: computedMonogram,
              tone,
              description:
                description.trim() ||
                'Espace d’entraide et d’échanges techniques pour la communauté.',
              category,
              visibility,
            });
          }}
          className="mt-5 space-y-4"
        >
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-bold ${COMMUNITY_TONE_CLASSES[tone]}`}
            >
              {computedMonogram}
            </div>
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-semibold">Couleur &amp; Monogramme</label>
              <div className="flex items-center gap-2">
                {TONES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTone(item)}
                    aria-label={`Couleur ${item}`}
                    className={`h-6 w-6 rounded-full ${COMMUNITY_TONE_CLASSES[item]} ${
                      tone === item
                        ? `ring-2 ring-blue-500 ring-offset-2 ${
                            t.isDark ? 'ring-offset-[#1c1f26]' : 'ring-offset-white'
                          }`
                        : ''
                    }`}
                  />
                ))}
                <input
                  type="text"
                  maxLength={2}
                  value={monogram}
                  onChange={(e) => setMonogram(e.target.value)}
                  placeholder="Initiales"
                  className={`ml-auto w-24 rounded-lg border px-2.5 py-1 font-mono text-xs uppercase focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Nom de la communauté</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: DevOps & Kubernetes Francophone"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Objet de la communauté, technologies abordées…"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CommunityCategorySlug)}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
              >
                {EXCHANGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Visibilité</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as 'Public' | 'Privé')}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
              >
                <option value="Public">Public (Découvrable)</option>
                <option value="Privé">Privé (Sur invitation)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-lg border px-4 py-2 text-xs font-medium ${t.borderHairline} ${t.textSecondary}`}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Créer la communauté
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. MODALE GESTION & PARAMÈTRES DE LA COMMUNAUTÉ                    */
/* ------------------------------------------------------------------ */
interface CommunitySettingsModalProps {
  theme: ExchangeTheme;
  community: ExchangeCommunity;
  allMembers: ExchangeMember[];
  onClose: () => void;
  onUpdateGeneral: (updates: Partial<ExchangeCommunity>) => void;
  onChangeMemberRole: (memberId: string, role: MemberRole) => void;
  onAddMember: (memberId: string) => void;
  onRemoveMember: (memberId: string) => void;
  onRegenerateInvite: () => void;
  onDeleteCommunity: () => void;
  onNotify: (msg: string) => void;
}

export function CommunitySettingsModal({
  theme,
  community,
  allMembers,
  onClose,
  onUpdateGeneral,
  onChangeMemberRole,
  onAddMember,
  onRemoveMember,
  onRegenerateInvite,
  onDeleteCommunity,
  onNotify,
}: CommunitySettingsModalProps) {
  const t = getThemeTokens(theme);
  const [tab, setTab] = useState<'general' | 'members' | 'invites' | 'channels' | 'danger'>('general');
  const [name, setName] = useState(community.name);
  const [description, setDescription] = useState(community.description);
  const [visibility, setVisibility] = useState(community.visibility);
  const [category, setCategory] = useState(community.category);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const serverMembers = allMembers.filter((m) => community.memberIds.includes(m.id));
  const nonMembers = allMembers.filter((m) => !community.memberIds.includes(m.id));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className={`flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${t.modalBg}`}>
        <div className={`flex items-center justify-between border-b px-6 py-4 ${t.borderHairline}`}>
          <div>
            <h2 id="community-settings-title" className="font-display text-lg font-bold">
              Paramètres · {community.name}
            </h2>
            <p className={`text-xs ${t.textMuted}`}>
              Gestion générale, membres, rôles, invitations et salons.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les paramètres"
            className={`rounded-lg p-1.5 ${t.textMuted} ${t.hoverRow}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
          {/* Menu latéral paramètres */}
          <nav className={`flex shrink-0 flex-row gap-1 overflow-x-auto border-b p-3 md:w-52 md:flex-col md:border-r md:border-b-0 ${t.borderHairline}`}>
            {(
              [
                { id: 'general', label: 'Paramètres généraux' },
                { id: 'members', label: 'Membres & Rôles' },
                { id: 'invites', label: 'Invitations' },
                { id: 'channels', label: 'Catégories & Salons' },
                { id: 'danger', label: 'Supprimer la communauté' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  tab === item.id
                    ? item.id === 'danger'
                      ? t.dangerSoftBtn
                      : t.activeRow
                    : item.id === 'danger'
                      ? `${t.dangerText} hover:bg-rose-500/10`
                      : t.textSecondary
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Contenu paramètres */}
          <div className="flex-1 overflow-y-auto p-6">
            {tab === 'general' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateGeneral({ name, description, visibility, category });
                  onNotify('Paramètres de la communauté mis à jour.');
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold">Nom de la communauté</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Catégorie</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CommunityCategorySlug)}
                      className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs ${t.inputBg}`}
                    >
                      {EXCHANGE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Visibilité</label>
                    <select
                      value={visibility}
                      onChange={(e) => setVisibility(e.target.value as 'Public' | 'Privé')}
                      className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs ${t.inputBg}`}
                    >
                      <option value="Public">Public</option>
                      <option value="Privé">Privé</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Enregistrer les modifications
                </button>
              </form>
            )}

            {tab === 'members' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Membres actuels ({serverMembers.length})
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {serverMembers.map((m) => (
                      <li
                        key={m.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${t.surfaceSubtle}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            initials={m.initials}
                            name={m.name}
                            tone={m.avatarTone}
                            size="sm"
                          />
                          <div>
                            <p className="text-xs font-semibold">{m.name}</p>
                            <p className={`font-mono text-[11px] ${t.textMuted}`}>{m.handle}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={community.memberRoles[m.id] ?? 'Membre'}
                            onChange={(e) =>
                              onChangeMemberRole(m.id, e.target.value as MemberRole)
                            }
                            aria-label={`Rôle de ${m.name}`}
                            className={`rounded-lg border px-2 py-1 text-xs ${t.inputBg}`}
                          >
                            <option value="Administrateur">Administrateur</option>
                            <option value="Modérateur">Modérateur</option>
                            <option value="Membre">Membre</option>
                          </select>
                            {serverMembers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onRemoveMember(m.id)}
                              title="Retirer ce membre"
                              aria-label={`Retirer ${m.name}`}
                              className={`rounded-lg p-1.5 ${t.dangerText} hover:bg-rose-500/15`}
                            >
                              <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {nonMembers.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Ajouter un membre de Sangisa
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {nonMembers.map((nm) => (
                        <button
                          key={nm.id}
                          type="button"
                          onClick={() => onAddMember(nm.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${t.borderHairline} ${t.hoverRow}`}
                        >
                          <UserPlus className={`h-3.5 w-3.5 ${t.accentText}`} aria-hidden="true" />
                          <span>{nm.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'invites' && (
              <div className="space-y-4">
                <p className={`text-xs leading-relaxed ${t.textSecondary}`}>
                  Partagez ce lien d&apos;invitation pour permettre à d&apos;autres membres de rejoindre{' '}
                  <strong>{community.name}</strong>.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`https://${community.inviteCode}`}
                    className={`flex-1 rounded-lg border px-3 py-2 font-mono text-xs ${t.inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof navigator !== 'undefined' && navigator.clipboard) {
                        navigator.clipboard.writeText(`https://${community.inviteCode}`).catch(() => {});
                      }
                      onNotify('Lien d’invitation copié.');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copier</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onRegenerateInvite}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${t.borderHairline} ${t.hoverRow}`}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Générer un nouveau lien</span>
                </button>
              </div>
            )}

            {tab === 'channels' && (
              <div className="space-y-3">
                <p className={`text-xs ${t.textMuted}`}>
                  Vue récapitulative des catégories et salons configurés (vous pouvez aussi les renommer ou réordonner directement dans la barre latérale).
                </p>
                {community.categories.map((cat) => (
                  <div key={cat.id} className={`rounded-xl border p-3 ${t.surfaceSubtle}`}>
                    <p className="text-xs font-bold">{cat.name}</p>
                    <ul className="mt-2 space-y-1 text-xs">
                      {cat.channels.map((ch) => (
                        <li key={ch.id} className={`flex items-center justify-between ${t.textSecondary}`}>
                          <span className="flex min-w-0 items-center gap-2">
                            <ChannelIcon type={ch.type} className={`h-3.5 w-3.5 shrink-0 ${t.textMuted}`} />
                            <span className="truncate">{ch.name}</span>
                          </span>
                          <span className={`text-[11px] ${t.textMuted}`}>
                            {{ text: 'Texte', voice: 'Vocal', announcement: 'Annonces' }[ch.type]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {tab === 'danger' && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-5">
                <h3 className={`flex items-center gap-2 font-display text-sm font-bold ${t.dangerText}`}>
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  <span>Supprimer la communauté</span>
                </h3>
                <p className={`mt-2 text-xs leading-relaxed ${t.textSecondary}`}>
                  Cette action retire définitivement <strong>{community.name}</strong>, ses catégories et ses salons de votre espace local.
                </p>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Supprimer cette communauté</span>
                  </button>
                ) : (
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onDeleteCommunity}
                      className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Confirmer la suppression
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className={`rounded-lg border px-3 py-2 text-xs ${t.borderHairline}`}
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. MODALE INVITATION RAPIDE                                        */
/* ------------------------------------------------------------------ */
interface InviteModalProps {
  theme: ExchangeTheme;
  community: ExchangeCommunity;
  allMembers: ExchangeMember[];
  onClose: () => void;
  onInviteMember: (memberId: string) => void;
}

export function InviteModal({
  theme,
  community,
  allMembers,
  onClose,
  onInviteMember,
}: InviteModalProps) {
  const t = getThemeTokens(theme);
  const [copied, setCopied] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${t.modalBg}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="invite-modal-title" className="font-display text-base font-bold">
              Inviter dans {community.name}
            </h2>
            <p className={`mt-0.5 text-xs ${t.textMuted}`}>
              Ajoutez des membres ou partagez le lien d&apos;accès.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className={`rounded-lg p-1 ${t.textMuted} ${t.hoverRow}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
          {allMembers.map((m) => {
            const alreadyIn = community.memberIds.includes(m.id);
            return (
              <div
                key={m.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${t.surfaceSubtle}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar initials={m.initials} name={m.name} tone={m.avatarTone} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{m.name}</p>
                    <p className={`truncate font-mono text-[11px] ${t.textMuted}`}>{m.handle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={alreadyIn}
                  onClick={() => onInviteMember(m.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold ${
                    alreadyIn
                      ? 'bg-emerald-600/15 text-emerald-500'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {alreadyIn ? 'Membre' : 'Inviter'}
                </button>
              </div>
            );
          })}
        </div>

        <div className={`mt-4 border-t pt-4 ${t.borderHairline}`}>
          <p className="text-xs font-semibold">Lien d&apos;invitation</p>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={`https://${community.inviteCode}`}
              className={`flex-1 rounded-lg border px-3 py-1.5 font-mono text-xs ${t.inputBg}`}
            />
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(`https://${community.inviteCode}`).catch(() => {});
                }
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. MODALES DM & GROUPE PRIVÉ (CRÉER / GÉRER)                       */
/* ------------------------------------------------------------------ */
interface NewDmModalProps {
  theme: ExchangeTheme;
  members: ExchangeMember[];
  currentUserId: string;
  onClose: () => void;
  onStartDm: (memberId: string) => void;
}

export function NewDmModal({
  theme,
  members,
  currentUserId,
  onClose,
  onStartDm,
}: NewDmModalProps) {
  const t = getThemeTokens(theme);
  const [query, setQuery] = useState('');
  const list = members.filter(
    (m) =>
      m.id !== currentUserId &&
      (m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.handle.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-dm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${t.modalBg}`}>
        <div className="flex items-center justify-between">
          <h2 id="new-dm-title" className="font-display text-base font-bold">
            Démarrer une conversation privée
          </h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className={t.textMuted}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un utilisateur..."
          className={`mt-3 w-full rounded-lg border px-3 py-2 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
        />
        <ul className="mt-3 max-h-64 space-y-1.5 overflow-y-auto">
          {list.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onStartDm(m.id)}
                className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left ${t.surfaceSubtle} ${t.hoverRow}`}
              >
                <div className="flex items-center gap-2.5">
                  <Avatar initials={m.initials} name={m.name} tone={m.avatarTone} size="sm" />
                  <div>
                    <p className="text-xs font-semibold">{m.name}</p>
                    <p className={`font-mono text-[11px] ${t.textMuted}`}>{m.handle}</p>
                  </div>
                </div>
                <span className={`text-xs font-semibold ${t.accentText}`}>Écrire →</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface GroupModalProps {
  theme: ExchangeTheme;
  mode: 'create' | 'manage';
  existingGroup?: PrivateConversation | null;
  members: ExchangeMember[];
  currentUserId: string;
  onClose: () => void;
  onCreateGroup: (name: string, tone: Tone, participantIds: string[]) => void;
  onUpdateGroup: (groupId: string, name: string, tone: Tone, participantIds: string[]) => void;
  onLeaveGroup: (groupId: string) => void;
}

export function GroupModal({
  theme,
  mode,
  existingGroup,
  members,
  currentUserId,
  onClose,
  onCreateGroup,
  onUpdateGroup,
  onLeaveGroup,
}: GroupModalProps) {
  const t = getThemeTokens(theme);
  const [name, setName] = useState(existingGroup?.name ?? '');
  const [tone, setTone] = useState<Tone>(existingGroup?.groupTone ?? 'blue');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    existingGroup?.participantIds ?? [currentUserId],
  );

  const toggleMember = (id: string) => {
    if (id === currentUserId) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${t.modalBg}`}>
        <div className="flex items-center justify-between">
          <h2 id="group-modal-title" className="font-display text-base font-bold">
            {mode === 'create' ? 'Créer un groupe privé' : 'Gérer le groupe privé'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className={t.textMuted}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const safeName = name.trim() || 'Nouveau groupe privé';
            if (mode === 'create') {
              onCreateGroup(safeName, tone, selectedIds);
            } else if (existingGroup) {
              onUpdateGroup(existingGroup.id, safeName, tone, selectedIds);
            }
          }}
          className="mt-4 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${COMMUNITY_TONE_CLASSES[tone]}`}
            >
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold">Couleur du groupe</label>
              <div className="mt-1.5 flex items-center gap-2">
                {TONES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTone(item)}
                    aria-label={`Couleur ${item}`}
                    className={`h-5 w-5 rounded-full ${COMMUNITY_TONE_CLASSES[item]} ${
                      tone === item
                        ? `ring-2 ring-blue-500 ring-offset-2 ${
                            t.isDark ? 'ring-offset-[#1c1f26]' : 'ring-offset-white'
                          }`
                        : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Nom du groupe</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Architecture API & Mobile"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold">
              Participants ({selectedIds.length})
            </label>
            <div className="mt-1.5 max-h-48 space-y-1.5 overflow-y-auto">
              {members.map((m) => {
                const checked = selectedIds.includes(m.id);
                const isSelf = m.id === currentUserId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isSelf}
                    onClick={() => toggleMember(m.id)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                      checked
                        ? 'border-blue-500/50 bg-blue-600/15'
                        : `${t.borderHairline} ${t.hoverRow}`
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Avatar initials={m.initials} name={m.name} tone={m.avatarTone} size="sm" />
                      <span>
                        {m.name} {isSelf ? '(Vous)' : ''}
                      </span>
                    </div>
                    {checked && <Check className={`h-4 w-4 ${t.accentText}`} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {mode === 'manage' && existingGroup ? (
              <button
                type="button"
                onClick={() => onLeaveGroup(existingGroup.id)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold ${t.dangerSoftBtn}`}
              >
                Quitter le groupe
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className={`rounded-lg border px-4 py-2 text-xs font-medium ${t.borderHairline}`}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                {mode === 'create' ? 'Créer le groupe' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
