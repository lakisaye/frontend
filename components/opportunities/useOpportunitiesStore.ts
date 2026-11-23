'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CURRENT_OPPORTUNITY_USER_ID,
  INITIAL_JOB_APPLICATIONS,
  INITIAL_JOB_OFFERS,
  INITIAL_MISSIONS,
  INITIAL_MISSION_ACTIVITIES,
  INITIAL_MISSION_PARTICIPATIONS,
  INITIAL_MISSION_PROPOSALS,
  INITIAL_MISSION_QUESTIONS,
  INITIAL_MISSION_SUBMISSIONS,
  INITIAL_MISSION_TEAMS,
  INITIAL_OPPORTUNITY_NOTIFICATIONS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PROFESSIONAL_PROFILE,
  INITIAL_PROFESSIONAL_USERS,
  INITIAL_TEAM_INVITATIONS,
} from '@/data/opportunitiesData';
import type {
  ApplicationStage,
  InterviewSchedule,
  JobApplication,
  JobOffer,
  Mission,
  MissionActivityItem,
  MissionParticipation,
  MissionProposal,
  MissionQuestion,
  MissionStatus,
  MissionSubmission,
  MissionTeam,
  OpportunityNotification,
  Organization,
  ProfessionalProfile,
  ProfessionalUser,
  TeamInvitation,
} from '@/types/opportunities';

const STORAGE_KEY = 'sangisa_opportunities_v1';
const SYNC_EVENT = 'sangisa-opportunities-sync';
const TOAST_EVENT = 'sangisa-opportunities-toast';

export interface OpportunityToast {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export interface OpportunitiesPersistedState {
  missions: Mission[];
  jobs: JobOffer[];
  users: ProfessionalUser[];
  organizations: Organization[];
  participations: MissionParticipation[];
  proposals: MissionProposal[];
  submissions: MissionSubmission[];
  teams: MissionTeam[];
  teamInvitations: TeamInvitation[];
  questions: MissionQuestion[];
  activities: MissionActivityItem[];
  applications: JobApplication[];
  favoriteMissionIds: string[];
  favoriteJobIds: string[];
  followedOrganizationIds: string[];
  profile: ProfessionalProfile;
  notifications: OpportunityNotification[];
  reportedMissionIds: string[];
  reportedJobIds: string[];
}

function getInitialState(): OpportunitiesPersistedState {
  const base: OpportunitiesPersistedState = {
    missions: INITIAL_MISSIONS,
    jobs: INITIAL_JOB_OFFERS,
    users: INITIAL_PROFESSIONAL_USERS,
    organizations: INITIAL_ORGANIZATIONS,
    participations: INITIAL_MISSION_PARTICIPATIONS,
    proposals: INITIAL_MISSION_PROPOSALS,
    submissions: INITIAL_MISSION_SUBMISSIONS,
    teams: INITIAL_MISSION_TEAMS,
    teamInvitations: INITIAL_TEAM_INVITATIONS,
    questions: INITIAL_MISSION_QUESTIONS,
    activities: INITIAL_MISSION_ACTIVITIES,
    applications: INITIAL_JOB_APPLICATIONS,
    favoriteMissionIds: ['mis-101', 'mis-105'],
    favoriteJobIds: ['job-202', 'job-214'],
    followedOrganizationIds: ['org-kivutech', 'org-sankofa'],
    profile: INITIAL_PROFESSIONAL_PROFILE,
    notifications: INITIAL_OPPORTUNITY_NOTIFICATIONS,
    reportedMissionIds: [],
    reportedJobIds: [],
  };

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<OpportunitiesPersistedState>;
    return {
      ...base,
      ...parsed,
      missions:
        Array.isArray(parsed.missions) && parsed.missions.length > 0
          ? parsed.missions
          : base.missions,
      jobs:
        Array.isArray(parsed.jobs) && parsed.jobs.length > 0
          ? parsed.jobs
          : base.jobs,
      users:
        Array.isArray(parsed.users) && parsed.users.length > 0
          ? parsed.users
          : base.users,
      organizations:
        Array.isArray(parsed.organizations) && parsed.organizations.length > 0
          ? parsed.organizations
          : base.organizations,
      participations: Array.isArray(parsed.participations)
        ? parsed.participations
        : base.participations,
      proposals: Array.isArray(parsed.proposals) ? parsed.proposals : base.proposals,
      submissions: Array.isArray(parsed.submissions)
        ? parsed.submissions
        : base.submissions,
      teams: Array.isArray(parsed.teams) ? parsed.teams : base.teams,
      teamInvitations: Array.isArray(parsed.teamInvitations)
        ? parsed.teamInvitations
        : base.teamInvitations,
      questions: Array.isArray(parsed.questions) ? parsed.questions : base.questions,
      activities: Array.isArray(parsed.activities) ? parsed.activities : base.activities,
      applications: Array.isArray(parsed.applications)
        ? parsed.applications
        : base.applications,
      favoriteMissionIds: Array.isArray(parsed.favoriteMissionIds)
        ? parsed.favoriteMissionIds
        : base.favoriteMissionIds,
      favoriteJobIds: Array.isArray(parsed.favoriteJobIds)
        ? parsed.favoriteJobIds
        : base.favoriteJobIds,
      followedOrganizationIds: Array.isArray(parsed.followedOrganizationIds)
        ? parsed.followedOrganizationIds
        : base.followedOrganizationIds,
      profile: parsed.profile ?? base.profile,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : base.notifications,
      reportedMissionIds: Array.isArray(parsed.reportedMissionIds)
        ? parsed.reportedMissionIds
        : base.reportedMissionIds,
      reportedJobIds: Array.isArray(parsed.reportedJobIds)
        ? parsed.reportedJobIds
        : base.reportedJobIds,
    };
  } catch {
    return base;
  }
}

let memoryToasts: OpportunityToast[] = [];

function persistState(next: OpportunitiesPersistedState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignorer les erreurs de quota localStorage
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
}

export function useOpportunitiesStore() {
  const [state, setState] = useState<OpportunitiesPersistedState>(getInitialState);
  const [toasts, setToasts] = useState<OpportunityToast[]>(memoryToasts);

  useEffect(() => {
    const onSync = (event: Event) => {
      const custom = event as CustomEvent<OpportunitiesPersistedState>;
      if (custom.detail) {
        setState(custom.detail);
      } else {
        setState(getInitialState());
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(getInitialState());
      }
    };
    const onToast = () => {
      setToasts([...memoryToasts]);
    };

    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener('storage', onStorage);
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(TOAST_EVENT, onToast);
    };
  }, []);

  const notify = useCallback(
    (message: string, tone: OpportunityToast['tone'] = 'success') => {
      const id = `opp-toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      memoryToasts = [...memoryToasts.slice(-3), { id, message, tone }];
      window.dispatchEvent(new CustomEvent(TOAST_EVENT));
      window.setTimeout(() => {
        memoryToasts = memoryToasts.filter((t) => t.id !== id);
        window.dispatchEvent(new CustomEvent(TOAST_EVENT));
      }, 3600);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    memoryToasts = memoryToasts.filter((t) => t.id !== id);
    window.dispatchEvent(new CustomEvent(TOAST_EVENT));
  }, []);

  const updateState = useCallback(
    (updater: (prev: OpportunitiesPersistedState) => OpportunitiesPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        persistState(next);
        return next;
      });
    },
    [],
  );

  // Favoris & Abonnements
  const toggleFavoriteMission = useCallback(
    (missionId: string, title?: string) => {
      let added = false;
      updateState((prev) => {
        const exists = prev.favoriteMissionIds.includes(missionId);
        added = !exists;
        return {
          ...prev,
          favoriteMissionIds: exists
            ? prev.favoriteMissionIds.filter((id) => id !== missionId)
            : [missionId, ...prev.favoriteMissionIds],
        };
      });
      notify(
        added
          ? `Mission « ${title ?? 'sélectionnée'} » ajoutée aux favoris`
          : 'Mission retirée des favoris',
        added ? 'success' : 'info',
      );
    },
    [notify, updateState],
  );

  const toggleFavoriteJob = useCallback(
    (jobId: string, title?: string) => {
      let added = false;
      updateState((prev) => {
        const exists = prev.favoriteJobIds.includes(jobId);
        added = !exists;
        return {
          ...prev,
          favoriteJobIds: exists
            ? prev.favoriteJobIds.filter((id) => id !== jobId)
            : [jobId, ...prev.favoriteJobIds],
        };
      });
      notify(
        added
          ? `Offre « ${title ?? 'sélectionnée'} » enregistrée dans vos favoris`
          : 'Offre retirée des favoris',
        added ? 'success' : 'info',
      );
    },
    [notify, updateState],
  );

  const toggleFollowOrganization = useCallback(
    (orgId: string, orgName?: string) => {
      let followed = false;
      updateState((prev) => {
        const exists = prev.followedOrganizationIds.includes(orgId);
        followed = !exists;
        return {
          ...prev,
          followedOrganizationIds: exists
            ? prev.followedOrganizationIds.filter((id) => id !== orgId)
            : [orgId, ...prev.followedOrganizationIds],
          organizations: prev.organizations.map((org) =>
            org.id === orgId
              ? {
                  ...org,
                  followersCount: Math.max(0, org.followersCount + (exists ? -1 : 1)),
                }
              : org,
          ),
        };
      });
      notify(
        followed
          ? `Vous suivez désormais ${orgName ?? 'cette organisation'}`
          : `Abonnement retiré pour ${orgName ?? 'cette organisation'}`,
        followed ? 'success' : 'info',
      );
    },
    [notify, updateState],
  );

  // Participation & Propositions Missions
  const participateInMission = useCallback(
    (missionId: string, teamId?: string) => {
      let alreadyJoined = false;
      let missionTitle = '';

      updateState((prev) => {
        const exists = prev.participations.some(
          (p) => p.missionId === missionId && p.userId === CURRENT_OPPORTUNITY_USER_ID,
        );
        if (exists) {
          alreadyJoined = true;
          return prev;
        }
        const mission = prev.missions.find((m) => m.id === missionId);
        missionTitle = mission?.title ?? 'la mission';

        const newPart: MissionParticipation = {
          id: `part-${Date.now()}`,
          missionId,
          userId: CURRENT_OPPORTUNITY_USER_ID,
          userName: prev.profile.fullName,
          userInitials: prev.profile.initials,
          userTone: prev.profile.avatarTone,
          userProfession: prev.profile.profession,
          joinedAt: new Date().toISOString().slice(0, 10),
          status: 'Active',
          teamId,
        };

        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId,
          actorName: prev.profile.fullName,
          action: 'a rejoint la mission en tant que participant',
          createdAt: 'À l’instant',
        };

        const notif: OpportunityNotification = {
          id: `notif-${Date.now()}`,
          type: 'Nouvelle participation',
          title: `Participation confirmée — ${missionTitle}`,
          message: 'Votre participation a été enregistrée dans « Mes participations ».',
          createdAt: 'À l’instant',
          isRead: false,
          targetHref: `/opportunites/missions/${missionId}`,
        };

        return {
          ...prev,
          participations: [newPart, ...prev.participations],
          missions: prev.missions.map((m) =>
            m.id === missionId
              ? { ...m, participantsCount: m.participantsCount + 1 }
              : m,
          ),
          activities: [activity, ...prev.activities],
          notifications: [notif, ...prev.notifications],
        };
      });

      if (alreadyJoined) {
        notify('Vous participez déjà à cette mission', 'info');
      } else {
        notify(`Participation enregistrée sur « ${missionTitle} »`);
      }
    },
    [notify, updateState],
  );

  const submitProposal = useCallback(
    (
      missionId: string,
      payload: { proposedAmount: string; estimatedDelay: string; coverMessage: string; methodology: string },
    ) => {
      updateState((prev) => {
        const mission = prev.missions.find((m) => m.id === missionId);
        const alreadyPart = prev.participations.some(
          (p) => p.missionId === missionId && p.userId === CURRENT_OPPORTUNITY_USER_ID,
        );

        const newProp: MissionProposal = {
          id: `prop-${Date.now()}`,
          missionId,
          userId: CURRENT_OPPORTUNITY_USER_ID,
          userName: prev.profile.fullName,
          userInitials: prev.profile.initials,
          userTone: prev.profile.avatarTone,
          userProfession: prev.profile.profession,
          proposedAmount: payload.proposedAmount.trim(),
          estimatedDelay: payload.estimatedDelay.trim(),
          coverMessage: payload.coverMessage.trim(),
          methodology: payload.methodology.trim(),
          submittedAt: new Date().toISOString().slice(0, 10),
          status: 'En attente',
        };

        const extraPart: MissionParticipation[] = alreadyPart
          ? []
          : [
              {
                id: `part-${Date.now() + 1}`,
                missionId,
                userId: CURRENT_OPPORTUNITY_USER_ID,
                userName: prev.profile.fullName,
                userInitials: prev.profile.initials,
                userTone: prev.profile.avatarTone,
                userProfession: prev.profile.profession,
                joinedAt: new Date().toISOString().slice(0, 10),
                status: 'Active',
              },
            ];

        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId,
          actorName: prev.profile.fullName,
          action: `a envoyé une proposition (${payload.proposedAmount} · ${payload.estimatedDelay})`,
          createdAt: 'À l’instant',
        };

        const notif: OpportunityNotification = {
          id: `notif-${Date.now()}`,
          type: 'Nouvelle proposition',
          title: `Proposition envoyée — ${mission?.title ?? 'Mission'}`,
          message: 'Votre proposition est visible dans Mes participations et auprès du créateur.',
          createdAt: 'À l’instant',
          isRead: false,
          targetHref: `/opportunites/activites?tab=participations`,
        };

        return {
          ...prev,
          proposals: [newProp, ...prev.proposals],
          participations: [...extraPart, ...prev.participations],
          missions: prev.missions.map((m) =>
            m.id === missionId && !alreadyPart
              ? { ...m, participantsCount: m.participantsCount + 1 }
              : m,
          ),
          activities: [activity, ...prev.activities],
          notifications: [notif, ...prev.notifications],
        };
      });
      notify('Proposition commerciale envoyée avec succès');
    },
    [notify, updateState],
  );

  const decideProposal = useCallback(
    (proposalId: string, decision: 'Retenue' | 'Refusée') => {
      updateState((prev) => {
        const target = prev.proposals.find((p) => p.id === proposalId);
        if (!target) return prev;

        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId: target.missionId,
          actorName: prev.profile.fullName,
          action:
            decision === 'Retenue'
              ? `a sélectionné la proposition de ${target.userName}`
              : `a refusé la proposition de ${target.userName}`,
          createdAt: 'À l’instant',
        };

        return {
          ...prev,
          proposals: prev.proposals.map((p) =>
            p.id === proposalId ? { ...p, status: decision } : p,
          ),
          participations: prev.participations.map((part) =>
            part.missionId === target.missionId && part.userId === target.userId
              ? { ...part, status: decision === 'Retenue' ? 'Retenue' : part.status }
              : part,
          ),
          missions:
            decision === 'Retenue'
              ? prev.missions.map((m) =>
                  m.id === target.missionId && m.status === 'Ouverte'
                    ? { ...m, status: 'En cours' }
                    : m,
                )
              : prev.missions,
          activities: [activity, ...prev.activities],
        };
      });
      notify(
        decision === 'Retenue'
          ? 'Prestataire sélectionné et mission passée En cours'
          : 'Proposition refusée',
        decision === 'Retenue' ? 'success' : 'info',
      );
    },
    [notify, updateState],
  );

  // Soumissions & Évaluations
  const submitWork = useCallback(
    (
      missionId: string,
      payload: {
        title: string;
        description: string;
        files: string[];
        githubUrl?: string;
        demoUrl?: string;
        figmaUrl?: string;
        documents: string[];
        teamId?: string;
      },
    ) => {
      updateState((prev) => {
        const mission = prev.missions.find((m) => m.id === missionId);
        const team = payload.teamId
          ? prev.teams.find((t) => t.id === payload.teamId)
          : undefined;
        const alreadyPart = prev.participations.some(
          (p) => p.missionId === missionId && p.userId === CURRENT_OPPORTUNITY_USER_ID,
        );

        const newSub: MissionSubmission = {
          id: `sub-${Date.now()}`,
          missionId,
          authorId: CURRENT_OPPORTUNITY_USER_ID,
          authorName: prev.profile.fullName,
          authorInitials: prev.profile.initials,
          authorTone: prev.profile.avatarTone,
          teamId: team?.id,
          teamName: team?.name,
          title: payload.title.trim(),
          description: payload.description.trim(),
          files: payload.files,
          githubUrl: payload.githubUrl?.trim() || undefined,
          demoUrl: payload.demoUrl?.trim() || undefined,
          figmaUrl: payload.figmaUrl?.trim() || undefined,
          documents: payload.documents,
          submittedAt: new Date().toISOString().slice(0, 10),
          status: 'Soumise',
        };

        const updatedParticipations: MissionParticipation[] = alreadyPart
          ? prev.participations.map((p) =>
              p.missionId === missionId && p.userId === CURRENT_OPPORTUNITY_USER_ID
                ? { ...p, status: 'Soumise' }
                : p,
            )
          : [
              {
                id: `part-${Date.now() + 2}`,
                missionId,
                userId: CURRENT_OPPORTUNITY_USER_ID,
                userName: prev.profile.fullName,
                userInitials: prev.profile.initials,
                userTone: prev.profile.avatarTone,
                userProfession: prev.profile.profession,
                joinedAt: new Date().toISOString().slice(0, 10),
                status: 'Soumise',
                teamId: team?.id,
              },
              ...prev.participations,
            ];

        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId,
          actorName: team ? `${prev.profile.fullName} (${team.name})` : prev.profile.fullName,
          action: `a déposé le livrable « ${newSub.title} »`,
          createdAt: 'À l’instant',
        };

        const notif: OpportunityNotification = {
          id: `notif-${Date.now()}`,
          type: 'Nouvelle soumission',
          title: `Soumission enregistrée — ${mission?.title ?? 'Mission'}`,
          message: `Livrable « ${newSub.title} » déposé avec succès.`,
          createdAt: 'À l’instant',
          isRead: false,
          targetHref: `/opportunites/missions/${missionId}`,
        };

        return {
          ...prev,
          submissions: [newSub, ...prev.submissions],
          participations: updatedParticipations,
          missions: prev.missions.map((m) =>
            m.id === missionId && !alreadyPart
              ? { ...m, participantsCount: m.participantsCount + 1 }
              : m,
          ),
          activities: [activity, ...prev.activities],
          notifications: [notif, ...prev.notifications],
        };
      });
      notify('Livrable soumis avec succès');
    },
    [notify, updateState],
  );

  const updateSubmission = useCallback(
    (
      submissionId: string,
      payload: {
        title: string;
        description: string;
        files: string[];
        githubUrl?: string;
        demoUrl?: string;
        figmaUrl?: string;
        documents: string[];
      },
    ) => {
      updateState((prev) => ({
        ...prev,
        submissions: prev.submissions.map((s) =>
          s.id === submissionId
            ? {
                ...s,
                title: payload.title.trim(),
                description: payload.description.trim(),
                files: payload.files,
                githubUrl: payload.githubUrl?.trim() || undefined,
                demoUrl: payload.demoUrl?.trim() || undefined,
                figmaUrl: payload.figmaUrl?.trim() || undefined,
                documents: payload.documents,
                updatedAt: new Date().toISOString().slice(0, 10),
                status: s.status === 'Correction demandée' ? 'Soumise' : s.status,
              }
            : s,
        ),
      }));
      notify('Soumission mise à jour');
    },
    [notify, updateState],
  );

  const evaluateSubmission = useCallback(
    (
      submissionId: string,
      payload: {
        score?: number;
        comment: string;
        decision: 'Évaluée' | 'Correction demandée' | 'Gagnante' | 'Refusée';
      },
    ) => {
      updateState((prev) => {
        const sub = prev.submissions.find((s) => s.id === submissionId);
        if (!sub) return prev;
        const mission = prev.missions.find((m) => m.id === sub.missionId);

        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId: sub.missionId,
          actorName: prev.profile.fullName,
          action:
            payload.decision === 'Gagnante'
              ? `a désigné « ${sub.title} » comme soumission gagnante`
              : payload.decision === 'Correction demandée'
                ? `a demandé une correction sur « ${sub.title} »`
                : payload.decision === 'Refusée'
                  ? `a refusé la soumission « ${sub.title} »`
                  : `a évalué « ${sub.title} » (${payload.score ?? 85}/100)`,
          createdAt: 'À l’instant',
        };

        const notif: OpportunityNotification | null =
          payload.decision === 'Gagnante'
            ? {
                id: `notif-${Date.now()}`,
                type: 'Sélection comme gagnant',
                title: `Gagnant sélectionné — ${mission?.title ?? 'Mission'}`,
                message: `La réalisation « ${sub.title} » a été sélectionnée comme gagnante.`,
                createdAt: 'À l’instant',
                isRead: false,
                targetHref: `/opportunites/missions/${sub.missionId}/gestion`,
              }
            : null;

        return {
          ...prev,
          submissions: prev.submissions.map((s) =>
            s.id === submissionId
              ? {
                  ...s,
                  score: payload.score ?? s.score,
                  evaluatorComment: payload.comment.trim() || s.evaluatorComment,
                  status: payload.decision,
                }
              : s,
          ),
          participations: prev.participations.map((p) =>
            p.missionId === sub.missionId && p.userId === sub.authorId
              ? {
                  ...p,
                  status:
                    payload.decision === 'Gagnante'
                      ? 'Retenue'
                      : payload.decision === 'Évaluée'
                        ? 'Évaluée'
                        : p.status,
                }
              : p,
          ),
          activities: [activity, ...prev.activities],
          notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
        };
      });

      const msgMap: Record<typeof payload.decision, string> = {
        Évaluée: 'Évaluation enregistrée',
        'Correction demandée': 'Demande de correction envoyée',
        Gagnante: 'Soumission sélectionnée comme gagnante !',
        Refusée: 'Soumission refusée',
      };
      notify(msgMap[payload.decision], payload.decision === 'Refusée' ? 'info' : 'success');
    },
    [notify, updateState],
  );

  // Équipes & Invitations
  const createTeam = useCallback(
    (payload: {
      name: string;
      description: string;
      missionId: string;
      invitedUserIds: string[];
    }) => {
      const teamId = `team-${Date.now()}`;
      updateState((prev) => {
        const mission = prev.missions.find((m) => m.id === payload.missionId);
        const newTeam: MissionTeam = {
          id: teamId,
          name: payload.name.trim(),
          description: payload.description.trim(),
          missionId: payload.missionId,
          leaderId: CURRENT_OPPORTUNITY_USER_ID,
          memberIds: [CURRENT_OPPORTUNITY_USER_ID],
          createdAt: new Date().toISOString().slice(0, 10),
          openToJoin: true,
        };

        const invitations: TeamInvitation[] = payload.invitedUserIds
          .map((uid) => prev.users.find((u) => u.id === uid))
          .filter((u): u is ProfessionalUser => Boolean(u))
          .map((u, idx) => ({
            id: `inv-${Date.now()}-${idx}`,
            teamId,
            teamName: newTeam.name,
            missionId: payload.missionId,
            missionTitle: mission?.title ?? 'Mission',
            fromUserId: CURRENT_OPPORTUNITY_USER_ID,
            fromUserName: prev.profile.fullName,
            toUserId: u.id,
            toUserName: u.name,
            toUserProfession: u.profession,
            direction: 'sent',
            status: 'En attente',
            sentAt: new Date().toISOString().slice(0, 10),
          }));

        const alreadyPart = prev.participations.some(
          (p) =>
            p.missionId === payload.missionId &&
            p.userId === CURRENT_OPPORTUNITY_USER_ID,
        );

        const extraPart: MissionParticipation[] = alreadyPart
          ? []
          : [
              {
                id: `part-${Date.now() + 3}`,
                missionId: payload.missionId,
                userId: CURRENT_OPPORTUNITY_USER_ID,
                userName: prev.profile.fullName,
                userInitials: prev.profile.initials,
                userTone: prev.profile.avatarTone,
                userProfession: prev.profile.profession,
                joinedAt: new Date().toISOString().slice(0, 10),
                status: 'Active',
                teamId,
              },
            ];

        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId: payload.missionId,
          actorName: prev.profile.fullName,
          action: `a créé l’équipe « ${newTeam.name} »`,
          createdAt: 'À l’instant',
        };

        return {
          ...prev,
          teams: [newTeam, ...prev.teams],
          teamInvitations: [...invitations, ...prev.teamInvitations],
          participations: [...extraPart, ...prev.participations],
          missions: prev.missions.map((m) =>
            m.id === payload.missionId && !alreadyPart
              ? { ...m, participantsCount: m.participantsCount + 1 }
              : m,
          ),
          activities: [activity, ...prev.activities],
        };
      });
      notify(`Équipe « ${payload.name} » créée`);
      return teamId;
    },
    [notify, updateState],
  );

  const joinTeam = useCallback(
    (teamId: string) => {
      updateState((prev) => {
        const team = prev.teams.find((t) => t.id === teamId);
        if (!team || team.memberIds.includes(CURRENT_OPPORTUNITY_USER_ID)) return prev;

        const alreadyPart = prev.participations.some(
          (p) =>
            p.missionId === team.missionId &&
            p.userId === CURRENT_OPPORTUNITY_USER_ID,
        );

        const extraPart: MissionParticipation[] = alreadyPart
          ? []
          : [
              {
                id: `part-${Date.now() + 4}`,
                missionId: team.missionId,
                userId: CURRENT_OPPORTUNITY_USER_ID,
                userName: prev.profile.fullName,
                userInitials: prev.profile.initials,
                userTone: prev.profile.avatarTone,
                userProfession: prev.profile.profession,
                joinedAt: new Date().toISOString().slice(0, 10),
                status: 'Active',
                teamId: team.id,
              },
            ];

        return {
          ...prev,
          teams: prev.teams.map((t) =>
            t.id === teamId
              ? { ...t, memberIds: [...t.memberIds, CURRENT_OPPORTUNITY_USER_ID] }
              : t,
          ),
          participations: [...extraPart, ...prev.participations],
          missions: prev.missions.map((m) =>
            m.id === team.missionId && !alreadyPart
              ? { ...m, participantsCount: m.participantsCount + 1 }
              : m,
          ),
        };
      });
      notify('Vous avez rejoint l’équipe');
    },
    [notify, updateState],
  );

  const inviteMemberToTeam = useCallback(
    (teamId: string, userId: string) => {
      updateState((prev) => {
        const team = prev.teams.find((t) => t.id === teamId);
        const user = prev.users.find((u) => u.id === userId);
        if (!team || !user) return prev;
        if (team.memberIds.includes(userId)) return prev;

        const mission = prev.missions.find((m) => m.id === team.missionId);
        const inv: TeamInvitation = {
          id: `inv-${Date.now()}`,
          teamId,
          teamName: team.name,
          missionId: team.missionId,
          missionTitle: mission?.title ?? 'Mission',
          fromUserId: prev.profile.fullName ? CURRENT_OPPORTUNITY_USER_ID : team.leaderId,
          fromUserName: prev.profile.fullName,
          toUserId: user.id,
          toUserName: user.name,
          toUserProfession: user.profession,
          direction: 'sent',
          status: 'En attente',
          sentAt: new Date().toISOString().slice(0, 10),
        };
        return {
          ...prev,
          teamInvitations: [inv, ...prev.teamInvitations],
        };
      });
      notify('Invitation envoyée au membre');
    },
    [notify, updateState],
  );

  const respondToTeamInvitation = useCallback(
    (invitationId: string, accept: boolean) => {
      updateState((prev) => {
        const inv = prev.teamInvitations.find((i) => i.id === invitationId);
        if (!inv) return prev;

        const nextTeams = accept
          ? prev.teams.map((t) =>
              t.id === inv.teamId && !t.memberIds.includes(inv.toUserId)
                ? { ...t, memberIds: [...t.memberIds, inv.toUserId] }
                : t,
            )
          : prev.teams;

        const alreadyPart = prev.participations.some(
          (p) =>
            p.missionId === inv.missionId &&
            p.userId === CURRENT_OPPORTUNITY_USER_ID,
        );

        const extraPart: MissionParticipation[] =
          accept && inv.direction === 'received' && !alreadyPart
            ? [
                {
                  id: `part-${Date.now() + 5}`,
                  missionId: inv.missionId,
                  userId: CURRENT_OPPORTUNITY_USER_ID,
                  userName: prev.profile.fullName,
                  userInitials: prev.profile.initials,
                  userTone: prev.profile.avatarTone,
                  userProfession: prev.profile.profession,
                  joinedAt: new Date().toISOString().slice(0, 10),
                  status: 'Active',
                  teamId: inv.teamId,
                },
              ]
            : [];

        return {
          ...prev,
          teams: nextTeams,
          teamInvitations: prev.teamInvitations.map((i) =>
            i.id === invitationId
              ? { ...i, status: accept ? 'Acceptée' : 'Refusée' }
              : i,
          ),
          participations: [...extraPart, ...prev.participations],
          missions:
            extraPart.length > 0
              ? prev.missions.map((m) =>
                  m.id === inv.missionId
                    ? { ...m, participantsCount: m.participantsCount + 1 }
                    : m,
                )
              : prev.missions,
        };
      });
      notify(accept ? 'Invitation d’équipe acceptée' : 'Invitation refusée', accept ? 'success' : 'info');
    },
    [notify, updateState],
  );

  const cancelSentInvitation = useCallback(
    (invitationId: string) => {
      updateState((prev) => ({
        ...prev,
        teamInvitations: prev.teamInvitations.filter((i) => i.id !== invitationId),
      }));
      notify('Invitation annulée', 'info');
    },
    [notify, updateState],
  );

  // Questions / Réponses & Signalement Missions
  const askMissionQuestion = useCallback(
    (missionId: string, question: string) => {
      updateState((prev) => {
        const entry: MissionQuestion = {
          id: `mq-${Date.now()}`,
          missionId,
          authorName: prev.profile.fullName,
          authorInitials: prev.profile.initials,
          authorTone: prev.profile.avatarTone,
          authorRole: prev.profile.profession,
          question: question.trim(),
          createdAt: new Date().toISOString().slice(0, 10),
        };
        return {
          ...prev,
          questions: [entry, ...prev.questions],
        };
      });
      notify('Question publiée sur la mission');
    },
    [notify, updateState],
  );

  const answerMissionQuestion = useCallback(
    (questionId: string, content: string) => {
      updateState((prev) => ({
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === questionId
            ? {
                ...q,
                answer: {
                  authorName: prev.profile.fullName,
                  content: content.trim(),
                  answeredAt: new Date().toISOString().slice(0, 10),
                },
              }
            : q,
        ),
      }));
      notify('Réponse publiée');
    },
    [notify, updateState],
  );

  const upsertMission = useCallback(
    (mission: Mission, isDraft: boolean) => {
      updateState((prev) => {
        const exists = prev.missions.some((m) => m.id === mission.id);
        const nextMissions = exists
          ? prev.missions.map((m) => (m.id === mission.id ? mission : m))
          : [mission, ...prev.missions];

        const notif: OpportunityNotification | null = !isDraft
          ? {
              id: `notif-${Date.now()}`,
              type: 'Publication validée',
              title: `Mission publiée — ${mission.title}`,
              message: 'Votre mission est maintenant visible dans la place de marché.',
              createdAt: 'À l’instant',
              isRead: false,
              targetHref: `/opportunites/missions/${mission.id}`,
            }
          : null;

        return {
          ...prev,
          missions: nextMissions,
          notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
        };
      });
      notify(
        isDraft
          ? `Brouillon « ${mission.title} » enregistré`
          : `Mission « ${mission.title} » publiée !`,
      );
    },
    [notify, updateState],
  );

  const changeMissionStatus = useCallback(
    (missionId: string, status: MissionStatus) => {
      updateState((prev) => {
        const activity: MissionActivityItem = {
          id: `act-${Date.now()}`,
          missionId,
          actorName: prev.profile.fullName,
          action: `a changé le statut de la mission vers « ${status} »`,
          createdAt: 'À l’instant',
        };
        return {
          ...prev,
          missions: prev.missions.map((m) =>
            m.id === missionId ? { ...m, status } : m,
          ),
          activities: [activity, ...prev.activities],
        };
      });
      notify(`Statut de la mission mis à jour : ${status}`);
    },
    [notify, updateState],
  );

  const reportMission = useCallback(
    (missionId: string, reason: string) => {
      updateState((prev) => ({
        ...prev,
        reportedMissionIds: prev.reportedMissionIds.includes(missionId)
          ? prev.reportedMissionIds
          : [...prev.reportedMissionIds, missionId],
      }));
      notify(`Signalement enregistré (${reason}). Merci pour votre vigilance.`, 'info');
    },
    [notify, updateState],
  );

  // Emplois, Candidatures & Recrutement
  const applyToJob = useCallback(
    (
      jobId: string,
      payload: {
        cvName: string;
        coverLetter: string;
        portfolioUrl?: string;
        extraDocuments: string[];
        customAnswers: { question: string; answer: string }[];
        newCvSize?: string;
      },
    ) => {
      let alreadyApplied = false;
      updateState((prev) => {
        const exists = prev.applications.some(
          (a) => a.jobId === jobId && a.applicantId === CURRENT_OPPORTUNITY_USER_ID,
        );
        if (exists) {
          alreadyApplied = true;
          return prev;
        }
        const job = prev.jobs.find((j) => j.id === jobId);
        const today = new Date().toISOString().slice(0, 10);

        const newApp: JobApplication = {
          id: `app-${Date.now()}`,
          jobId,
          applicantId: CURRENT_OPPORTUNITY_USER_ID,
          applicantName: prev.profile.fullName,
          applicantInitials: prev.profile.initials,
          applicantTone: prev.profile.avatarTone,
          applicantProfession: prev.profile.profession,
          applicantExperience: `${prev.profile.experiences.length} expérience(s) renseignée(s)`,
          applicantSkills: prev.profile.skills,
          cvName: payload.cvName,
          coverLetter: payload.coverLetter.trim(),
          portfolioUrl: payload.portfolioUrl?.trim() || undefined,
          extraDocuments: payload.extraDocuments,
          customAnswers: payload.customAnswers,
          stage: 'Reçues',
          appliedAt: today,
          recruiterNotes: '',
          history: [
            {
              id: `h-${Date.now()}`,
              stage: 'Reçues',
              note: 'Candidature envoyée depuis Sangisa Opportunités',
              date: today,
            },
          ],
        };

        const cvExists = prev.profile.cvs.some((c) => c.name === payload.cvName);
        const nextCvs = cvExists
          ? prev.profile.cvs
          : [
              {
                id: `cv-${Date.now()}`,
                name: payload.cvName,
                updatedAt: today,
                size: payload.newCvSize ?? '380 Ko',
                isDefault: false,
              },
              ...prev.profile.cvs,
            ];

        const notif: OpportunityNotification = {
          id: `notif-${Date.now()}`,
          type: 'Nouvelle candidature',
          title: `Candidature envoyée — ${job?.title ?? 'Offre'}`,
          message: `Votre candidature auprès de ${job?.organizationName ?? 'l’organisation'} est suivie dans « Mes candidatures ».`,
          createdAt: 'À l’instant',
          isRead: false,
          targetHref: '/opportunites/activites?tab=candidatures',
        };

        return {
          ...prev,
          applications: [newApp, ...prev.applications],
          jobs: prev.jobs.map((j) =>
            j.id === jobId ? { ...j, applicantsCount: j.applicantsCount + 1 } : j,
          ),
          profile: { ...prev.profile, cvs: nextCvs },
          notifications: [notif, ...prev.notifications],
        };
      });

      if (alreadyApplied) {
        notify('Vous avez déjà postulé à cette offre', 'info');
      } else {
        notify('Candidature envoyée avec succès !');
      }
    },
    [notify, updateState],
  );

  const upsertJobOffer = useCallback(
    (job: JobOffer, isDraft: boolean) => {
      updateState((prev) => {
        const exists = prev.jobs.some((j) => j.id === job.id);
        const nextJobs = exists
          ? prev.jobs.map((j) => (j.id === job.id ? job : j))
          : [job, ...prev.jobs];

        const notif: OpportunityNotification | null = !isDraft
          ? {
              id: `notif-${Date.now()}`,
              type: 'Publication validée',
              title: `Offre publiée — ${job.title}`,
              message: 'Votre offre d’emploi est désormais en ligne et prête à recevoir des candidatures.',
              createdAt: 'À l’instant',
              isRead: false,
              targetHref: `/opportunites/emplois/${job.id}`,
            }
          : null;

        return {
          ...prev,
          jobs: nextJobs,
          notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
        };
      });
      notify(
        isDraft
          ? `Brouillon d’offre « ${job.title} » enregistré`
          : `Offre d’emploi « ${job.title} » publiée !`,
      );
    },
    [notify, updateState],
  );

  const moveApplicationStage = useCallback(
    (applicationId: string, nextStage: ApplicationStage) => {
      updateState((prev) => {
        const target = prev.applications.find((a) => a.id === applicationId);
        if (!target || target.stage === nextStage) return prev;
        const job = prev.jobs.find((j) => j.id === target.jobId);
        const today = new Date().toISOString().slice(0, 10);

        const notif: OpportunityNotification = {
          id: `notif-${Date.now()}`,
          type: 'Changement de statut',
          title: `Candidature déplacée : ${nextStage}`,
          message: `${target.applicantName} est passé(e) à l’étape « ${nextStage} » pour ${job?.title ?? 'l’offre'}.`,
          createdAt: 'À l’instant',
          isRead: false,
          targetHref: '/opportunites/recrutement',
        };

        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId
              ? {
                  ...a,
                  stage: nextStage,
                  history: [
                    ...a.history,
                    {
                      id: `h-${Date.now()}`,
                      stage: nextStage,
                      note: `Déplacement vers « ${nextStage} » par le recruteur`,
                      date: today,
                    },
                  ],
                }
              : a,
          ),
          notifications: [notif, ...prev.notifications],
        };
      });
      notify(`Candidat déplacé vers « ${nextStage} »`);
    },
    [notify, updateState],
  );

  const updateRecruiterNote = useCallback(
    (applicationId: string, recruiterNotes: string) => {
      updateState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === applicationId ? { ...a, recruiterNotes } : a,
        ),
      }));
      notify('Note privée du recruteur enregistrée');
    },
    [notify, updateState],
  );

  const scheduleInterview = useCallback(
    (
      applicationId: string,
      payload: {
        date: string;
        time: string;
        type: InterviewSchedule['type'];
        locationOrLink: string;
        instructions: string;
      },
    ) => {
      updateState((prev) => {
        const app = prev.applications.find((a) => a.id === applicationId);
        if (!app) return prev;
        const job = prev.jobs.find((j) => j.id === app.jobId);
        const today = new Date().toISOString().slice(0, 10);

        const interview: InterviewSchedule = {
          id: `int-${Date.now()}`,
          applicationId,
          jobId: app.jobId,
          jobTitle: job?.title ?? 'Offre d’emploi',
          candidateName: app.applicantName,
          date: payload.date,
          time: payload.time,
          type: payload.type,
          locationOrLink: payload.locationOrLink.trim(),
          instructions: payload.instructions.trim(),
          createdAt: today,
        };

        const notif: OpportunityNotification = {
          id: `notif-${Date.now()}`,
          type: 'Invitation à un entretien',
          title: `Entretien programmé — ${app.applicantName}`,
          message: `${payload.type} le ${payload.date} à ${payload.time} pour ${job?.title ?? 'le poste'}.`,
          createdAt: 'À l’instant',
          isRead: false,
          targetHref: '/opportunites/recrutement',
        };

        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId
              ? {
                  ...a,
                  stage: a.stage === 'Reçues' || a.stage === 'Présélectionnées' ? 'Entretien' : a.stage,
                  interview,
                  history: [
                    ...a.history,
                    {
                      id: `h-${Date.now()}`,
                      stage: 'Entretien',
                      note: `Entretien ${payload.type} programmé le ${payload.date} à ${payload.time}`,
                      date: today,
                    },
                  ],
                }
              : a,
          ),
          notifications: [notif, ...prev.notifications],
        };
      });
      notify('Entretien programmé et candidat notifié');
    },
    [notify, updateState],
  );

  const reportJob = useCallback(
    (jobId: string, reason: string) => {
      updateState((prev) => ({
        ...prev,
        reportedJobIds: prev.reportedJobIds.includes(jobId)
          ? prev.reportedJobIds
          : [...prev.reportedJobIds, jobId],
      }));
      notify(`Signalement enregistré (${reason}).`, 'info');
    },
    [notify, updateState],
  );

  // Profil professionnel
  const updateProfessionalProfile = useCallback(
    (patch: Partial<ProfessionalProfile>) => {
      updateState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      notify('Profil professionnel mis à jour');
    },
    [notify, updateState],
  );

  // Notifications
  const markNotificationRead = useCallback(
    (notificationId: string) => {
      updateState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: true } : n,
        ),
      }));
    },
    [updateState],
  );

  const markAllNotificationsRead = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    notify('Toutes les notifications ont été marquées comme lues', 'info');
  }, [notify, updateState]);

  const unreadNotificationsCount = state.notifications.filter((n) => !n.isRead).length;

  return {
    ...state,
    currentUserId: CURRENT_OPPORTUNITY_USER_ID,
    unreadNotificationsCount,
    toasts,
    notify,
    dismissToast,
    toggleFavoriteMission,
    toggleFavoriteJob,
    toggleFollowOrganization,
    participateInMission,
    submitProposal,
    decideProposal,
    submitWork,
    updateSubmission,
    evaluateSubmission,
    createTeam,
    joinTeam,
    inviteMemberToTeam,
    respondToTeamInvitation,
    cancelSentInvitation,
    askMissionQuestion,
    answerMissionQuestion,
    upsertMission,
    changeMissionStatus,
    reportMission,
    applyToJob,
    upsertJobOffer,
    moveApplicationStage,
    updateRecruiterNote,
    scheduleInterview,
    reportJob,
    updateProfessionalProfile,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
