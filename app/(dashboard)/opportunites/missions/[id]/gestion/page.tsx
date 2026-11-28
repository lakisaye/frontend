import React from 'react';
import { MissionManagementWorkspace } from '@/components/opportunities/MissionManagementWorkspace';

interface MissionManagementPageProps {
  params?: { id?: string };
}

/**
 * Tableau de gestion d'une mission publiée (/opportunites/missions/[id]/gestion).
 */
export default function MissionManagementPage({ params }: MissionManagementPageProps) {
  const missionId = params?.id ?? 'mis-101';
  return <MissionManagementWorkspace key={missionId} missionId={missionId} />;
}
