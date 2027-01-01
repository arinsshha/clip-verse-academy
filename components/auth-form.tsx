import Link from 'next/link';
export default function AuthForm({ mode }: { mode: 'signin' | 'signup' }) {
  return <main className="auth-page">
    <div className="auth-card">
      <Link href="/" className="brand"><span className="brand-mark">▶</span><span>ClipWins <b>Academy</b></span></Link>
      <span className="eyebrow">CUSTOMER ACCOUNT</span>
      <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
      <p>{mode === 'signup' ? 'Create an account to keep your purchases and downloads together.' : 'Sign in to view your orders and digital products.'}</p>
      <div className="auth-error" role="status">Sign-in and registration are unavailable because no identity provider is configured.</div>
      <form>
        {mode === 'signup' && <label>Full name<input autoComplete="name" disabled /></label>}
        <label>Email address<input type="email" autoComplete="email" disabled /></label>
        <label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} disabled /></label>
        <button className="button button-primary" disabled>{mode === 'signup' ? 'Registration unavailable' : 'Sign-in unavailable'}</button>
      </form>
      <div className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to ClipWins Academy?'} <Link href={mode === 'signup' ? '/auth/signin' : '/auth/signup'}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</Link></div>
      <Link className="auth-back" href="/">← Back to store</Link>
    </div>
  </main>;
}
