'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

type AuditEntry = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  actor: { name: string | null; email: string } | null;
};

export default function AdminAudit() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);
  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/audit', { cache: 'no-store' });
      const data = await response.json() as { entries?: AuditEntry[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load audit log.');
      setEntries(data.entries ?? []);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load audit log.');
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return <>
    <div className="admin-heading"><div><span className="eyebrow">CLIPWINS CONTROL ROOM</span><h1>Audit log</h1><p>Recent administrative and payment actions. Latest 100 entries.</p></div><button className="button button-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={16}/> Refresh</button></div>
    {message && <p className="admin-message error" role="status">{message}</p>}
    <section className="admin-panel"><div className="admin-panel-title"><div><h2>Activity history</h2><p>{entries.length} events</p></div></div>
      {entries.map((entry) => <article className="admin-customer-row" key={entry.id}><div><strong>{entry.action.replaceAll('_', ' ')}</strong><span>{entry.entityType}{entry.entityId ? ` · ${entry.entityId}` : ''}</span><small>{entry.actor?.name || entry.actor?.email || 'System'} · {new Date(entry.createdAt).toLocaleString()}</small></div></article>)}
      {!busy && !entries.length && <p className="admin-empty">No audit entries yet.</p>}
    </section>
  </>;
}
