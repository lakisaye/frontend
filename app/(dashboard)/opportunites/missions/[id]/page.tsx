import React from 'react';
import { MissionDetailWorkspace } from '@/components/opportunities/MissionDetailWorkspace';

interface MissionDetailPageProps {
  params?: { id?: string };
}

/**
 * Page détaillée d'une mission (/opportunites/missions/[id]).
 */
export default function MissionDetailPage({ params }: MissionDetailPageProps) {
  const missionId = params?.id ?? 'mis-101';
  return <MissionDetailWorkspace key={missionId} missionId={missionId} />;
}
