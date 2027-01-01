import AdminReports from '@/components/admin-reports';
import AdminNavigation from '@/components/admin-navigation';

export const metadata = { title: 'Sales reports | ClipWins Academy' };

export default function AdminReportsPage() {
  return <main className="admin-shell"><div className="admin-wrap"><AdminNavigation/><AdminReports/></div></main>;
}
