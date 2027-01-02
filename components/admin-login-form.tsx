'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { COURSE_PRICING } from '@/lib/pricing';
import { formatINR } from '@/lib/utils';

export default function AdminLoginForm({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || 'Admin sign-in failed.');

      const { next } = await searchParams;
      const destination = next?.startsWith('/admin/') || next === '/admin' ? next : '/admin';
      router.replace(destination);
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Admin sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <div className="auth-card">
      <Link href="/" className="brand"><span className="brand-mark">▶</span><span>ClipWins <b>Academy</b></span></Link>
      <span className="eyebrow">ADMIN ACCESS</span>
      <h1>Sign in</h1>
      <p>Enter the configured admin password to manage the {formatINR(COURSE_PRICING.currentPrice)} package download.</p>
      <form onSubmit={submit}>
        <label>Admin password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <Link className="auth-back" href="/">← Back to store</Link>
    </div>
  </main>;
}
