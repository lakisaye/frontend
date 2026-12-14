'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Mail,
  Plus,
  Send,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import { formatShortDate } from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';

export function TeamsWorkspace() {
  const {
    teams,
    teamInvitations,
    missions,
    users,
    currentUserId,
    createTeam,
    joinTeam,
    inviteMemberToTeam,
    respondToTeamInvitation,
    cancelSentInvitation,
    submitWork,
  } = useOpportunitiesStore();

  const collaborativeMissions = useMemo(
    () =>
      missions.filter(
        (m) => m.status !== 'Brouillon' && m.participationFormat !== 'Individuelle',
      ),
    [missions],
  );

  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [collectiveSubOpen, setCollectiveSubOpen] = useState(false);

  // Création d'équipe
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [newTeamMissionId, setNewTeamMissionId] = useState(
    collaborativeMissions[0]?.id ?? missions[0]?.id ?? '',
  );
  const [selectedInviteIds, setSelectedInviteIds] = useState<string[]>([]);

  // Inviter un membre depuis la fiche équipe
  const [inviteTargetUserId, setInviteTargetUserId] = useState('');

  // Soumission collective
  const [colTitle, setColTitle] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [colGithub, setColGithub] = useState('');
  const [colDemo, setColDemo] = useState('');

  const selectedTeam = teams.find((t) => t.id === selectedTeamId) ?? teams[0];
  const receivedInvitations = teamInvitations.filter(
    (inv) => inv.direction === 'received',
  );
  const sentInvitations = teamInvitations.filter((inv) => inv.direction === 'sent');

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newTeamMissionId) return;
    const createdId = createTeam({
      name: newTeamName,
      description: newTeamDesc,
      missionId: newTeamMissionId,
      invitedUserIds: selectedInviteIds,
    });
    setSelectedTeamId(createdId);
    setCreateOpen(false);
    setNewTeamName('');
    setNewTeamDesc('');
    setSelectedInviteIds([]);
  };

  const handleCollectiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || !colTitle.trim() || !colDesc.trim()) return;
    submitWork(selectedTeam.missionId, {
      title: colTitle,
      description: colDesc,
      files: ['livrable-collectif.zip'],
      githubUrl: colGithub,
      demoUrl: colDemo,
      documents: ['Synthese_Equipe.pdf'],
      teamId: selectedTeam.id,
    });
    setCollectiveSubOpen(false);
    setColTitle('');
    setColDesc('');
    setColGithub('');
    setColDemo('');
  };

  return (
    <OpportunitiesShell activeSection="missions">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Collaborations & Équipes projets
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Gestion des équipes
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Créez une équipe, invitez des spécialistes complémentaires, gérez vos
              invitations et déposez des soumissions collectives.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Créer une équipe</span>
          </button>
        </div>

        {/* Invitations reçues & envoyées */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Mail className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Invitations reçues ({receivedInvitations.length})</span>
            </h2>

            <div className="mt-3 space-y-2.5">
              {receivedInvitations.length === 0 ? (
                <p className="text-xs text-slate-500">Aucune invitation reçue.</p>
              ) : (
                receivedInvitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{inv.teamName}</p>
                      <p className="text-[11px] text-slate-600">
                        Invité(e) par {inv.fromUserName} · {inv.missionTitle}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatShortDate(inv.sentAt)} · Statut : {inv.status}
                      </p>
                    </div>
                    {inv.status === 'En attente' ? (
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() => respondToTeamInvitation(inv.id, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Accepter
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToTeamInvitation(inv.id, false)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                          Refuser
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-slate-600">
                        {inv.status}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Send className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Invitations envoyées ({sentInvitations.length})</span>
            </h2>

            <div className="mt-3 space-y-2.5">
              {sentInvitations.length === 0 ? (
                <p className="text-xs text-slate-500">Aucune invitation envoyée.</p>
              ) : (
                sentInvitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {inv.toUserName} → {inv.teamName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {inv.toUserProfession} · Statut : {inv.status}
                      </p>
                    </div>
                    {inv.status === 'En attente' && (
                      <button
                        type="button"
                        onClick={() => cancelSentInvitation(inv.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Liste des équipes & Détail d'équipe */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Toutes les équipes ({teams.length})
            </h2>
            {teams.map((team) => {
              const linkedMission = missions.find((m) => m.id === team.missionId);
              const isSelected = selectedTeam?.id === team.id;
              const isMember = team.memberIds.includes(currentUserId);
              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-slate-900">
                      {team.name}
                    </p>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {team.memberIds.length} membre(s)
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-600">
                    Mission : {linkedMission?.title ?? 'Mission'}
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold text-blue-700">
                    {isMember ? 'Vous êtes membre' : 'Ouverte aux adhésions'}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {selectedTeam ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                {(() => {
                  const mission = missions.find((m) => m.id === selectedTeam.missionId);
                  const leader = users.find((u) => u.id === selectedTeam.leaderId);
                  const members = selectedTeam.memberIds
                    .map((id) => users.find((u) => u.id === id))
                    .filter((u): u is NonNullable<typeof u> => Boolean(u));
                  const isMember = selectedTeam.memberIds.includes(currentUserId);
                  const availableToInvite = users.filter(
                    (u) => !selectedTeam.memberIds.includes(u.id),
                  );

                  return (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-blue-700">
                            Détail de l’équipe
                          </p>
                          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                            {selectedTeam.name}
                          </h2>
                          <p className="mt-1 text-xs text-slate-600">
                            {selectedTeam.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {isMember ? (
                            <button
                              type="button"
                              onClick={() => setCollectiveSubOpen(true)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Soumission collective</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => joinTeam(selectedTeam.id)}
                              className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              Rejoindre l’équipe
                            </button>
                          )}
                        </div>
                      </div>

                      {mission && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                          <span className="text-slate-500">Mission associée : </span>
                          <Link
                            href={`/opportunites/missions/${mission.id}`}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {mission.title}
                          </Link>
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          Responsable d’équipe :{' '}
                          <span className="text-blue-700">
                            {leader?.name ?? 'Responsable'}
                          </span>
                        </p>

                        <div className="mt-3 space-y-2.5">
                          {members.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                            >
                              <div className="flex items-center gap-3">
                                <Avatar
                                  initials={m.initials}
                                  name={m.name}
                                  tone={m.avatarTone}
                                  size="sm"
                                />
                                <div>
                                  <p className="text-xs font-bold text-slate-900">
                                    {m.name}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {m.profession} · {m.location}
                                  </p>
                                </div>
                              </div>
                              {m.id === selectedTeam.leaderId && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                                  Responsable
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {isMember && availableToInvite.length > 0 && (
                        <div className="border-t border-slate-100 pt-4">
                          <label className="block text-xs font-semibold text-slate-800">
                            Inviter un membre supplémentaire
                          </label>
                          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                            <select
                              value={inviteTargetUserId}
                              onChange={(e) => setInviteTargetUserId(e.target.value)}
                              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                            >
                              <option value="">Sélectionner un professionnel...</option>
                              {availableToInvite.map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.name} — {u.profession}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!inviteTargetUserId}
                              onClick={() => {
                                if (!inviteTargetUserId) return;
                                inviteMemberToTeam(selectedTeam.id, inviteTargetUserId);
                                setInviteTargetUserId('');
                              }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                            >
                              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Envoyer l’invitation</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </section>
            ) : null}
          </div>
        </div>
      </div>

      {/* Modale Créer une équipe */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-team-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="create-team-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Créer une nouvelle équipe
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nom de l’équipe *
                </label>
                <input
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="Ex : Équipe Kinshasa FinOps"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mission cible *
                </label>
                <select
                  value={newTeamMissionId}
                  onChange={(e) => setNewTeamMissionId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                >
                  {collaborativeMissions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newTeamDesc}
                  onChange={(e) => setNewTeamDesc(e.target.value)}
                  placeholder="Compétences complémentaires recherchées..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Inviter des membres
                </p>
                <div className="mt-1.5 max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                  {users
                    .filter((u) => u.id !== currentUserId)
                    .map((u) => (
                      <label
                        key={u.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs hover:bg-slate-50"
                      >
                        <span>
                          <span className="font-semibold text-slate-900">{u.name}</span> ·{' '}
                          <span className="text-slate-500">{u.profession}</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={selectedInviteIds.includes(u.id)}
                          onChange={() =>
                            setSelectedInviteIds((prev) =>
                              prev.includes(u.id)
                                ? prev.filter((id) => id !== u.id)
                                : [...prev, u.id],
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300 text-blue-700"
                        />
                      </label>
                    ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Créer l’équipe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Soumission Collective */}
      {collectiveSubOpen && selectedTeam && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="collective-sub-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="collective-sub-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Soumission collective — {selectedTeam.name}
              </h2>
              <button
                type="button"
                onClick={() => setCollectiveSubOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCollectiveSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Titre du livrable collectif *
                </label>
                <input
                  type="text"
                  required
                  value={colTitle}
                  onChange={(e) => setColTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Description de la contribution d’équipe *
                </label>
                <textarea
                  rows={3}
                  required
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Lien GitHub
                  </label>
                  <input
                    type="url"
                    value={colGithub}
                    onChange={(e) => setColGithub(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Lien Démo
                  </label>
                  <input
                    type="url"
                    value={colDemo}
                    onChange={(e) => setColDemo(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCollectiveSubOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Déposer pour l’équipe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OpportunitiesShell>
  );
}
