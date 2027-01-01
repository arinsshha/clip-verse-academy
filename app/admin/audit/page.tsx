import AdminAudit from '@/components/admin-audit';
import AdminNavigation from '@/components/admin-navigation';

export const metadata = { title: 'Audit log | ClipWins Academy' };

export default function AdminAuditPage() {
  return <main className="admin-shell"><div className="admin-wrap"><AdminNavigation/><AdminAudit/></div></main>;
}
