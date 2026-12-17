import { Suspense } from 'react';
import type { Metadata } from 'next';

import { MyActivitiesWorkspace } from '@/components/opportunities/MyActivitiesWorkspace';

export const metadata: Metadata = { title: 'Mes activités · Lakisaye' };

/**
 * Espace personnel Mes activités (/opportunites/activites?tab=…).
 */
export default function MyActivitiesPage() {
  return (
    <Suspense>
      <MyActivitiesWorkspace />
    </Suspense>
  );
}
