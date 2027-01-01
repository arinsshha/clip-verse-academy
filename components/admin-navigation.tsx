'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminNavigation() {
  const router = useRouter();
  const [error, setError] = useState('');

  async function signOut() {
    setError('');
    const response = await fetch('/api/admin/logout', { method: 'POST' });
    if (!response.ok) {
      setError('Could not sign out. Please try again.');
      return;
    }
    router.replace('/admin-login');
    router.refresh();
  }

  return (
    <header className="admin-top">
      <Link className="brand" href="/">
        <span className="brand-mark">▶</span>
        <span>ClipWins <b>Academy</b></span>
      </Link>
      <nav className="admin-nav-links" aria-label="Admin navigation">
        <Link href="/admin">Products</Link>
        <Link href="/admin/categories">Categories</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/customers">Customers</Link>
        <Link href="/admin/emails">Email</Link>
        <Link href="/admin/reports">Reports</Link>
        <Link href="/admin/audit">Audit log</Link>
        <Link href="/admin/assets">Private files</Link>
        <Link href="/" className="admin-back"><ArrowLeft size={15}/> Storefront</Link>
        <button className="button button-ghost button-small" onClick={() => void signOut()}>Sign out</button>
      </nav>
      {error && <p className="admin-message" role="alert">{error}</p>}
    </header>
  );
}
