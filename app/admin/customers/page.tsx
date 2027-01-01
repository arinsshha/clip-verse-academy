import AdminCustomers from '@/components/admin-customers';
import AdminNavigation from '@/components/admin-navigation';

export const metadata = { title: 'Customers | ClipWins Academy' };

export default function AdminCustomersPage() {
  return <main className="admin-shell"><div className="admin-wrap"><AdminNavigation/><AdminCustomers/></div></main>;
}
