'use client';

import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { FileUp, RefreshCw, Trash2 } from 'lucide-react';
import AdminNavigation from '@/components/admin-navigation';

type Product = { id: string; name: string; status: string };
type Asset = {
  id: string;
  name: string;
  mimeType: string | null;
  sizeBytes: string | null;
  type: 'ZIP' | 'PDF' | 'VIDEO' | 'OTHER';
  isPublished: boolean;
  createdAt: string;
};

function classifyFile(file: File): Asset['type'] {
  const name = file.name.toLowerCase();
  if (name.endsWith('.zip')) return 'ZIP';
  if (name.endsWith('.pdf')) return 'PDF';
  if (file.type.startsWith('video/')) return 'VIDEO';
  return 'OTHER';
}

function getMimeType(file: File) {
  if (file.type) return file.type;
  const extension = file.name.toLowerCase().split('.').pop();
  if (extension === 'zip') return 'application/zip';
  if (extension === 'pdf') return 'application/pdf';
  return 'application/octet-stream';
}

function formatBytes(bytes: string | null) {
  if (!bytes) return 'File size unavailable';
  const size = Number(bytes);
  return size < 1024 * 1024 ? `${(size / 1024).toFixed(0)} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminAssets({ products }: { products: Product[] }) {
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const loadAssets = useCallback(async () => {
    if (!productId) {
      setAssets([]);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/assets?productId=${encodeURIComponent(productId)}`, { cache: 'no-store' });
      const data = await response.json() as { assets?: Asset[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load assets.');
      setAssets(data.assets || []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load assets.');
    } finally {
      setBusy(false);
    }
  }, [productId]);

  useEffect(() => { void loadAssets(); }, [loadAssets]);

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size < 1 || file.size > 1_073_741_824) {
      setMessage('Choose a file smaller than 1 GB.');
      event.target.value = '';
      return;
    }
    if (!productId) {
      setMessage('Create a product before uploading files.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const mimeType = getMimeType(file);
      const response = await fetch('/api/admin/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          name: file.name,
          mimeType,
          sizeBytes: file.size,
          type: classifyFile(file),
        }),
      });
      const upload = await response.json() as { assetId?: string; uploadUrl?: string; headers?: Record<string, string>; error?: string };
      if (!response.ok || !upload.uploadUrl) throw new Error(upload.error || 'Could not prepare file upload.');

      const uploaded = await fetch(upload.uploadUrl, {
        method: 'PUT',
        headers: upload.headers,
        body: file,
      });
      if (!uploaded.ok) throw new Error('Storage rejected the file upload. Check the bucket CORS and upload settings.');
      setMessage('Private file uploaded. Publish it when it is ready for entitled customers.');
      await loadAssets();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'File upload failed.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  }

  async function setPublished(asset: Asset, isPublished: boolean) {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/admin/assets/${asset.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not update file.');
      setMessage(isPublished ? 'File published for entitled customers.' : 'File unpublished.');
      await loadAssets();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update file.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteAsset(asset: Asset) {
    if (!window.confirm(`Permanently delete "${asset.name}"?`)) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/admin/assets/${asset.id}`, { method: 'DELETE' });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not delete file.');
      setMessage('File deleted.');
      await loadAssets();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not delete file.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="admin-wrap">
    <AdminNavigation/>
    <div className="admin-heading">
      <div><span className="eyebrow">PRIVATE DIGITAL DELIVERY</span><h1>Product assets</h1><p>Upload privately, then publish only verified files.</p></div>
      <button className="button button-ghost" onClick={() => void loadAssets()} disabled={busy}><RefreshCw size={16}/> Refresh</button>
    </div>
    {message && <p className="admin-message">{message}</p>}
    <section className="admin-panel">
      <div className="admin-panel-title"><div><h2>Upload a file</h2><p>ZIP, PDF, video or approved image files; maximum 1 GB.</p></div><FileUp/></div>
      <div className="admin-form">
        <label>Product<select value={productId} onChange={(event) => setProductId(event.target.value)}>
          <option value="">Select a product</option>
          {products.map((product) => <option value={product.id} key={product.id}>{product.name} · {product.status}</option>)}
        </select></label>
        <label>File<input type="file" accept=".zip,.pdf,.mp4,.mov,.webm,.png,.jpg,.jpeg" disabled={busy || !productId} onChange={(event) => void uploadFile(event)}/></label>
      </div>
    </section>
    <section className="admin-panel asset-list-panel">
      <div className="admin-panel-title"><div><h2>Stored assets</h2><p>Unpublished files are not visible to customers.</p></div></div>
      {!productId
        ? <p className="admin-empty">Create a product before uploading assets.</p>
        : assets.length === 0
          ? <p className="admin-empty">{busy ? 'Loading assets…' : 'No files uploaded for this product.'}</p>
          : assets.map((asset) => <article className="asset-row" key={asset.id}>
            <div className="admin-product-info"><strong>{asset.name}</strong><span>{asset.type} · {formatBytes(asset.sizeBytes)}</span><small>{asset.mimeType || 'Unknown content type'} · {new Date(asset.createdAt).toLocaleDateString('en-IN')}</small></div>
            <div className="admin-product-actions">
              <span className={`status-pill ${asset.isPublished ? 'status-active' : 'status-draft'}`}>{asset.isPublished ? 'PUBLISHED' : 'PRIVATE'}</span>
              <button type="button" disabled={busy} onClick={() => void setPublished(asset, !asset.isPublished)}>{asset.isPublished ? 'Unpublish' : 'Publish'}</button>
              {!asset.isPublished && <button type="button" className="archive-action" disabled={busy} aria-label={`Delete ${asset.name}`} onClick={() => void deleteAsset(asset)}><Trash2 size={15}/></button>}
            </div>
          </article>)}
    </section>
  </div>;
}
