import AdminEmails from '@/components/admin-emails';
import AdminNavigation from '@/components/admin-navigation';

export const metadata = { title: 'Email outbox | ClipWins Academy' };

export default function AdminEmailsPage() {
  return <main className="admin-shell"><div className="admin-wrap"><AdminNavigation/><AdminEmails/></div></main>;
}
