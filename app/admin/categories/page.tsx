import AdminCategories from '@/components/admin-categories';
import AdminNavigation from '@/components/admin-navigation';

export const metadata = { title: 'Categories | ClipWins Academy' };

export default function AdminCategoriesPage() {
  return <main className="admin-shell"><div className="admin-wrap"><AdminNavigation/><AdminCategories/></div></main>;
}
