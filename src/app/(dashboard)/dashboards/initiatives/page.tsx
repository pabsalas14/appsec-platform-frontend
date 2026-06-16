import { redirect } from 'next/navigation';

/** Ruta histórica — canonical: `/dashboards/iniciativas`. */
export default function InitiativesLegacyRedirect() {
  redirect('/dashboards/iniciativas');
}
