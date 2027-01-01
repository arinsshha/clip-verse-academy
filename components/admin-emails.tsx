'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

type EmailEntry = {
  id: string;
  toEmail: string;
  messageType: string;
  status: string;
  attemptCount: number;
  lastError: string | null;
  updatedAt: string;
  order: { orderNumber: string; status: string };
};

export default function AdminEmails() {
  const [emails, setEmails] = useState<EmailEntry[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/emails', { cache: 'no-store' });
      const data = await response.json() as { emails?: EmailEntry[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load email outbox.');
      setEmails(data.emails ?? []);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load email outbox.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function retry(id: string) {
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/emails/${id}/retry`, { method: 'POST' });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not send email.');
      setMessage('Confirmation email sent.');
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not send email.');
      await load();
    }
  }

  return <>
    <div className="admin-heading">
      <div><span className="eyebrow">CLIPWINS CONTROL ROOM</span><h1>Email outbox</h1><p>Review transactional email delivery and retry eligible messages.</p></div>
      <button className="button button-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={16}/> Refresh</button>
    </div>
    {message && <p className="admin-message error" role="status">{message}</p>}
    <section className="admin-panel">
      <div className="admin-panel-title"><div><h2>Recent messages</h2><p>Latest 100 messages</p></div></div>
      {emails.map((email) => <article className="admin-customer-row" key={email.id}>
        <div><strong>{email.messageType.replaceAll('_', ' ')}</strong><span>{email.toEmail} · Order {email.order.orderNumber}</span><small>{email.attemptCount} attempts · Updated {new Date(email.updatedAt).toLocaleString()}{email.lastError ? ` · ${email.lastError}` : ''}</small></div>
        <div><span className={`status-pill status-${email.status.toLowerCase()}`}>{email.status}</span>{(email.status === 'FAILED' || email.status === 'PENDING') && email.order.status === 'PAID' && <button className="button button-ghost" disabled={busy} onClick={() => void retry(email.id)}>Retry delivery</button>}</div>
      </article>)}
      {!busy && !emails.length && <p className="admin-empty">No transactional emails yet.</p>}
    </section>
  </>;
}
