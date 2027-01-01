import AdminLoginForm from '@/components/admin-login-form';

export const metadata = { title: 'Admin sign in | ClipWins Academy' };

export default function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <AdminLoginForm searchParams={searchParams} />;
}
