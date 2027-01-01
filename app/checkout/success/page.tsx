import Link from 'next/link';
import { CheckCircle2, Download, XCircle } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { readDownloadToken } from '@/lib/download-token';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Payment status | ClipWins Academy' };

type PageProps = { searchParams: Promise<{ status?: string; token?: string }> };

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const { status, token } = await searchParams;
  const purchaseId = token ? readDownloadToken(token) : null;
  let purchaseVerified = false;
  let downloadAvailable = false;
  let verificationUnavailable = false;

  if (purchaseId) {
    try {
      const purchase = await prisma.purchase.findUnique({ where: { id: purchaseId } });
      if (purchase?.status === 'PAID' && purchase.productSlug === 'skills') {
        purchaseVerified = true;
        const asset = await prisma.productAsset.findFirst({
          where: { productSlug: 'skills', isPublished: true },
          select: { id: true },
        });
        downloadAvailable = Boolean(asset);
      }
    } catch (error) {
      console.error('Could not load verified purchase status.', error);
      verificationUnavailable = true;
    }
  }

  const failed = status === 'failed' || status === 'unverified';
  const pending = status === 'pending';

  return <main className="account-page">
    <header className="site-header">
      <Link className="brand" href="/"><span className="brand-mark">▶</span><span>ClipWins <b>Academy</b></span></Link>
    </header>
    <div className="shell account-wrap">
      {failed ? <XCircle size={36} aria-hidden="true"/> : <CheckCircle2 size={36} aria-hidden="true"/>}
      <span className="eyebrow">PAYMENT STATUS</span>
      <h1>{downloadAvailable || purchaseVerified ? <>Payment <span className="gradient-text">confirmed.</span></> : pending ? <>Confirmation <span className="gradient-text">in progress.</span></> : failed ? <>Payment could not be <span className="gradient-text">verified.</span></> : <>Payment status <span className="gradient-text">unavailable.</span></>}</h1>

      {downloadAvailable ? <>
        <p className="hero-lead">Your payment is verified. Your package file is ready to download.</p>
        <a className="button button-primary" href={`/api/downloads/skills?token=${encodeURIComponent(token ?? '')}`}><Download size={17}/> Download The Skills — 8 Niches</a>
      </> : purchaseVerified ? <>
        <p className="auth-error" role="status">Your payment is confirmed, but the package file is not published right now. Please contact support.</p>
      </> : pending ? <>
        <p className="auth-error" role="status">Razorpay has not confirmed this payment yet. Please wait a few minutes and refresh this page; do not pay again.</p>
      </> : failed ? <>
        <p className="auth-error" role="status">We could not verify this payment. If your account was charged, contact support with your Razorpay payment receipt.</p>
      </> : verificationUnavailable ? <>
        <p className="auth-error" role="status">Your payment status could not be loaded right now. Please refresh this page shortly.</p>
      </> : status === 'setup' ? <>
        <p className="auth-error" role="status">Payment confirmation is not configured. Please contact support before trying again.</p>
      </> : <>
        <p className="auth-error" role="status">No verified purchase was found for this download. Complete checkout to access the package.</p>
      </>}

      {!downloadAvailable && <Link className="button button-ghost" href="/">Return to store</Link>}
    </div>
  </main>;
}
