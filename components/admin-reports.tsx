'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

type Report = {
  rangeStart: string;
  paidOrders: number;
  grossPaise: number;
  refundedPaise: number;
  netPaise: number;
  daily: { date: string; grossPaise: number; refundedPaise: number; orders: number; netPaise: number }[];
};
const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function AdminReports() {
  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);
  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/reports', { cache: 'no-store' });
      const data = await response.json() as Report & { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load report.');
      setReport(data);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load report.');
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const max = Math.max(1, ...(report?.daily.map((day) => day.grossPaise) ?? []));
  return <>
    <div className="admin-heading"><div><span className="eyebrow">CLIPWINS CONTROL ROOM</span><h1>Sales report</h1><p>Captured order totals for the last 30 days, adjusted for processed refunds.</p></div><button className="button button-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={16}/> Refresh</button></div>
    {message && <p className="admin-message error" role="status">{message}</p>}
    {report && <>
      <div className="admin-stats admin-report-stats"><article><span>Gross sales</span><strong>{money(report.grossPaise)}</strong></article><article><span>Processed refunds</span><strong>{money(report.refundedPaise)}</strong></article><article><span>Net sales</span><strong>{money(report.netPaise)}</strong></article></div>
      <section className="admin-panel"><div className="admin-panel-title"><div><h2>Daily sales</h2><p>{report.paidOrders} paid orders in this period</p></div></div>
        <div className="admin-report-list">{report.daily.map((day) => <div className="admin-report-row" key={day.date}><time>{new Date(`${day.date}T00:00:00Z`).toLocaleDateString()}</time><div className="admin-report-track"><span style={{ width: `${Math.max(1, day.grossPaise / max * 100)}%` }}/></div><strong>{money(day.netPaise)}</strong><small>{day.orders} orders</small></div>)}</div>
      </section>
    </>}
  </>;
}
