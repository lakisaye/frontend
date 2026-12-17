import type { Metadata } from 'next';

import { DiscoverOpportunitiesWorkspace } from '@/components/opportunities/DiscoverOpportunitiesWorkspace';

export const metadata: Metadata = { title: 'Missions & Emplois · Lakisaye' };

/**
 * Page d'accueil du module Missions & Emplois (/opportunites) — Découvrir.
 */
export default function OpportunitiesDiscoverPage() {
  return <DiscoverOpportunitiesWorkspace />;
}
