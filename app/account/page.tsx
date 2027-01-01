import Link from 'next/link';

export const metadata = { title: 'My account | ClipWins Academy' };

export default function AccountPage() {
  return <main className="account-page">
    <header className="site-header">
      <Link className="brand" href="/"><span className="brand-mark">▶</span><span>ClipWins <b>Academy</b></span></Link>
    </header>
    <div className="shell account-wrap">
      <span className="eyebrow">CUSTOMER SPACE</span>
      <h1>Your <span className="gradient-text">account.</span></h1>
      <p className="auth-error" role="status">Customer sign-in and order history are not available yet. Verified buyers receive a time-limited download link after payment.</p>
      <p className="hero-lead">Your account, purchases and eligible downloads.</p>

      <section className="account-panel">
        <div className="account-panel-head">
          <div><h2>Your downloads</h2><p>Private files for products you own.</p></div>
          <Link href="/">Browse products →</Link>
        </div>
        <div className="account-empty"><h3>No account downloads</h3><p>Downloads are currently provided on the verified payment confirmation page.</p></div>
      </section>

      <section className="account-panel">
        <div className="account-panel-head">
          <div><h2>Order history</h2><p>Orders you&apos;ve created with ClipWins Academy.</p></div>
        </div>
        <div className="account-empty"><h3>Order history is not available yet</h3><p>Customer accounts are not enabled. You can still complete a secure checkout for The Skills package.</p><Link className="button button-primary" href="/products/skills">Explore The Skills</Link></div>
      </section>
      <p className="account-note">Secure package purchases are available from the product page. Save your payment confirmation link to access the download again within seven days.</p>
    </div>
  </main>;
}
