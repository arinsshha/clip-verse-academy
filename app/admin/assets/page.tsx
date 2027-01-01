import AdminAssets from '@/components/admin-assets';

export const metadata = { title: 'Private assets | ClipWins Academy' };

export default function AdminAssetsPage() {
  return <main className="admin-shell"><AdminAssets products={[{ id: 'skills', name: 'The Skills — 8 Niches', status: 'ACTIVE' }]}/></main>;
}
