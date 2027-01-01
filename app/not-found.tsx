import Link from 'next/link';
export default function NotFound() { return <main className="not-found"><span className="eyebrow">404 / NOT FOUND</span><h1>This page went off-script.</h1><p>The page you’re looking for doesn’t exist.</p><Link href="/" className="button button-primary">Back to ClipWins <span>→</span></Link></main>; }
