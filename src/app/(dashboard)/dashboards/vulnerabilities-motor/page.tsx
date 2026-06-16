import { redirect } from 'next/navigation';

/** Alias BRD: vista concentrada por motor (misma ruta que `/dashboards/concentrado`). */
export default function VulnerabilitiesMotorPage() {
  redirect('/dashboards/concentrado');
}
