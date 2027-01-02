import AdminAssets from '@/components/admin-assets';

export const metadata = { title: 'Private assets | ClipWins Academy' };

export default function AdminAssetsPage() {
  return <main className="admin-shell"><AdminAssets products={[{ id: 'skills', name: 'The Skills Pack', status: 'ACTIVE' }]}/></main>;
}
