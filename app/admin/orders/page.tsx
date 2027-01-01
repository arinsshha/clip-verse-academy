import AdminOrders from '@/components/admin-orders';
import AdminNavigation from '@/components/admin-navigation';

export const metadata = { title: 'Orders | ClipWins Academy' };

export default function AdminOrdersPage() {
  return <main className="admin-shell"><div className="admin-wrap"><AdminNavigation/><AdminOrders/></div></main>;
}
