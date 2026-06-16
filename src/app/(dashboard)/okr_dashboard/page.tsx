import { redirect } from 'next/navigation';

/** Ruta histórica — canonical: `/dashboards/okr`. */
export default function OkrDashboardLegacyRedirect() {
  redirect('/dashboards/okr');
}
