'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RefreshCw, Save, Tags } from 'lucide-react';

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  _count: { products: number };
};
type Form = { name: string; slug: string; description: string; sortOrder: string; isActive: boolean };
const empty: Form = { name: '', slug: '', description: '', sortOrder: '0', isActive: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/categories', { cache: 'no-store' });
      const data = await response.json() as { categories?: Category[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load categories.');
      setCategories(data.categories ?? []);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load categories.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function edit(category: Category) {
    setEditing(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      sortOrder: String(category.sortOrder),
      isActive: category.isActive,
    });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(editing ? `/api/admin/categories/${editing}` : '/api/admin/categories', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, sortOrder: Number(form.sortOrder) }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not save category.');
      setForm(empty);
      setEditing(null);
      setMessage(editing ? 'Category updated.' : 'Category created.');
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save category.');
      setBusy(false);
    }
  }

  async function archive(category: Category) {
    if (!window.confirm(`Archive “${category.name}”? Existing product and order history will be preserved.`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, { method: 'DELETE' });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not archive category.');
      setMessage('Category archived.');
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not archive category.');
      setBusy(false);
    }
  }

  function updateName(name: string) {
    setForm((current) => ({
      ...current,
      name,
      ...(editing ? {} : { slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }),
    }));
  }

  return <>
    <div className="admin-heading">
      <div><span className="eyebrow">CLIPWINS CONTROL ROOM</span><h1>Categories</h1><p>Organize products without deleting existing catalog associations.</p></div>
      <button className="button button-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={16}/> Refresh</button>
    </div>
    {message && <p className="admin-message error" role="status">{message}</p>}
    <div className="admin-grid">
      <section className="admin-panel">
        <div className="admin-panel-title"><div><h2>{editing ? 'Edit category' : 'Add a category'}</h2><p>Slug is used for stable category URLs.</p></div><Tags/></div>
        <form className="admin-form" onSubmit={(event) => void save(event)}>
          <label>Name<input required minLength={2} maxLength={100} value={form.name} onChange={(event) => updateName(event.target.value)}/></label>
          <label>Slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={120} value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value.toLowerCase() })}/></label>
          <label>Description<textarea rows={3} maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}/></label>
          <label>Sort order<input type="number" min="0" max="10000" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}/></label>
          {editing && <label className="admin-check"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })}/> Active</label>}
          <div className="admin-actions"><button className="button button-primary" disabled={busy}><Save size={16}/>{editing ? 'Save changes' : 'Create category'}</button>{editing && <button type="button" className="button button-ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
        </form>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-title"><div><h2>All categories</h2><p>{categories.length} categories</p></div></div>
        {categories.map((category) => <article className="admin-customer-row" key={category.id}>
          <div><strong>{category.name}</strong><span>/{category.slug} · {category._count.products} products</span><small>{category.isActive ? 'Active' : 'Archived'} · Sort {category.sortOrder}</small></div>
          <div className="admin-product-actions"><button type="button" onClick={() => edit(category)}>Edit</button>{category.isActive && <button type="button" className="archive-action" onClick={() => void archive(category)}>Archive</button>}</div>
        </article>)}
        {!busy && !categories.length && <p className="admin-empty">No categories created.</p>}
      </section>
    </div>
  </>;
}
