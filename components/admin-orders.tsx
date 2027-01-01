'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';

type Order = {
  id: string;
  status: string;
  totalPaise: number;
  createdAt: string;
  user: { name: string | null; email: string };
  items: { productNameSnapshot: string; quantity: number; lineTotalPaise: number }[];
  payments: { status: string; attempts: { providerPaymentId: string; status: string }[] }[];
  refunds: { id: string; amountPaise: number; status: string; reason: string | null; createdAt: string }[];
};

const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/orders', { cache: 'no-store' });
      const data = await response.json() as { orders?: Order[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load orders.');
      setOrders(data.orders ?? []);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load orders.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function refund(order: Order) {
    const amountPaise = Math.round(Number(amounts[order.id]) * 100);
    if (!Number.isSafeInteger(amountPaise) || amountPaise < 1) {
      setMessage('Enter a valid refund amount in rupees.');
      return;
    }
    if (!window.confirm(`Request a ${money(amountPaise)} refund for order ${order.id}?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountPaise, requestKey: crypto.randomUUID() }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok && response.status !== 502) throw new Error(data.error || 'Refund request failed.');
      setMessage(data.error || (response.status === 202 ? 'Refund is pending with Razorpay.' : 'Refund request submitted.'));
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Refund request failed.');
      setBusy(false);
    }
  }

  const filtered = orders.filter((order) => `${order.id} ${order.user.email} ${order.user.name ?? ''} ${order.status}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <div className="admin-heading">
      <div><span className="eyebrow">CLIPWINS CONTROL ROOM</span><h1>Orders</h1><p>Review payment and refund history. Showing the latest 100 orders.</p></div>
      <button className="button button-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={16}/> Refresh</button>
    </div>
    {message && <p className="admin-message error" role="status">{message}</p>}
    <div className="admin-panel">
      <div className="admin-panel-title"><div><h2>Order history</h2><p>{filtered.length} orders shown</p></div><Search/></div>
      <input className="admin-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ID, customer, or status"/>
      {filtered.map((order) => {
        const reserved = order.refunds.filter((refund) => refund.status === 'pending' || refund.status === 'processed').reduce((sum, refund) => sum + refund.amountPaise, 0);
        const refundable = order.totalPaise - reserved;
        const canRefund = (order.status === 'PAID' || order.status === 'PARTIALLY_REFUNDED') && refundable > 0;
        return <article className="admin-order-row" key={order.id}>
          <div className="admin-order-head">
            <div><strong>{order.user.name || order.user.email}</strong><span>{order.user.email} · {new Date(order.createdAt).toLocaleString()}</span><small>Order {order.id}</small></div>
            <div><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status.replaceAll('_', ' ')}</span><strong>{money(order.totalPaise)}</strong></div>
          </div>
          <ul>{order.items.map((item, index) => <li key={`${item.productNameSnapshot}-${index}`}>{item.productNameSnapshot} × {item.quantity} <span>{money(item.lineTotalPaise)}</span></li>)}</ul>
          <p className="admin-order-meta">Payment: {order.payments.map((payment) => `${payment.status}${payment.attempts[0] ? ` (${payment.attempts[0].providerPaymentId})` : ''}`).join(', ') || 'No payment record'}</p>
          {order.refunds.length > 0 && <div className="admin-refunds">{order.refunds.map((refund) => <p key={refund.id}>Refund {money(refund.amountPaise)} · {refund.status} · {new Date(refund.createdAt).toLocaleDateString()}</p>)}</div>}
          {canRefund && <div className="admin-refund-form"><label>Refund amount (₹)<input type="number" min="0.01" max={(refundable / 100).toFixed(2)} step="0.01" value={amounts[order.id] ?? (refundable / 100).toFixed(2)} onChange={(event) => setAmounts((current) => ({ ...current, [order.id]: event.target.value }))}/></label><button className="button button-ghost" disabled={busy} onClick={() => void refund(order)}>Request refund · up to {money(refundable)}</button></div>}
        </article>;
      })}
      {!busy && !filtered.length && <p className="admin-empty">No orders found.</p>}
    </div>
  </>;
}
