import { redirect } from 'next/navigation';

/** Ruta histórica — canonical: `/dashboards/emerging-themes`. */
export default function TemasAuditoriasLegacyRedirect() {
  redirect('/dashboards/emerging-themes');
}
