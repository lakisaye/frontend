import React from 'react';
import { JobDetailWorkspace } from '@/components/opportunities/JobDetailWorkspace';

interface JobDetailPageProps {
  params?: { id?: string };
}

/**
 * Page détaillée d'une offre d'emploi (/opportunites/emplois/[id]).
 */
export default function JobDetailPage({ params }: JobDetailPageProps) {
  const jobId = params?.id ?? 'job-201';
  return <JobDetailWorkspace key={jobId} jobId={jobId} />;
}
