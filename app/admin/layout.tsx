import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_SESSION_COOKIE, isAdminAuthConfigured, verifyAdminSessionToken } from '@/lib/admin-session';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!isAdminAuthConfigured()) redirect('/admin-login?setup=required');
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifyAdminSessionToken(token)) redirect('/admin-login?next=/admin');

  return <>
    <div className="shell">
      <p className="auth-error" role="status">
        Package uploads are enabled. Other admin data tools are not implemented yet.
      </p>
    </div>
    {children}
  </>;
}
