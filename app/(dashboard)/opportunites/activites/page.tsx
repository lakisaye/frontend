import { Suspense } from 'react';

import { MyActivitiesWorkspace } from '@/components/opportunities/MyActivitiesWorkspace';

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
