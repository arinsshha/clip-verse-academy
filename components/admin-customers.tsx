'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';

type Customer = {
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
  _count: { orders: number };
  paidOrders: number;
  netSpendPaise: number;
};

const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/customers', { cache: 'no-store' });
      const data = await response.json() as { customers?: Customer[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load customers.');
      setCustomers(data.customers ?? []);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load customers.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const filtered = customers.filter((customer) => `${customer.name ?? ''} ${customer.email}`.toLowerCase().includes(query.toLowerCase()));

  return <>
    <div className="admin-heading">
      <div><span className="eyebrow">CLIPWINS CONTROL ROOM</span><h1>Customers</h1><p>Customer accounts and paid-order totals. Showing the latest 100 accounts.</p></div>
      <button className="button button-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={16}/> Refresh</button>
    </div>
    {message && <p className="admin-message error" role="status">{message}</p>}
    <div className="admin-panel">
      <div className="admin-panel-title"><div><h2>Customer accounts</h2><p>{filtered.length} customers shown</p></div><Search/></div>
      <input className="admin-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email"/>
      {filtered.map((customer) => <article className="admin-customer-row" key={customer.id}>
        <div><strong>{customer.name || 'Unnamed customer'}</strong><span>{customer.email}</span><small>Joined {new Date(customer.createdAt).toLocaleDateString()}</small></div>
        <div><strong>{money(customer.netSpendPaise)}</strong><span>{customer.paidOrders} paid orders</span><small>{customer._count.orders} total orders</small></div>
      </article>)}
      {!busy && !filtered.length && <p className="admin-empty">No customers found.</p>}
    </div>
  </>;
}
