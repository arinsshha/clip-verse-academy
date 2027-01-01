import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Clapperboard, Download, Lightbulb, Play, ShieldCheck, UserRound, Zap } from 'lucide-react';
import { skillsNiches, libraryCategories } from '@/lib/catalog';
import { getStoreProducts } from '@/lib/store-products';
import { SectionTitle } from '@/components/section-title';
import { FAQ } from '@/components/faq';
import { ExampleVideos } from '@/components/example-videos';
import { HeroVideo } from '@/components/hero-video';
import { MobileNavigation } from '@/components/mobile-navigation';
import { formatINR } from '@/lib/utils';

const steps = [
  { icon: Lightbulb, title: 'Learn the skills', text: 'Understand the formats, hooks and simple workflows behind short-form animated videos.' },
  { icon: Clapperboard, title: 'Make it — or pick it', text: 'Create your own videos using what you learn, or explore the ready-to-post library.' },
  { icon: Zap, title: 'Post consistently', text: 'Build a repeatable routine for publishing and learning from your results.' },
];
const benefits = [
  ['Never run out of ideas', 'Explore formats and niches that give you new directions for content.'],
  ['Make a full animated video', 'Learn how to bring a short video together from idea to final edit.'],
  ['Post from day one', 'Use a simple workflow to move from learning to publishing.'],
  ['Grow with a simple system', 'Create a repeatable process for testing and improving your videos.'],
  ['Understand how earning works', 'Learn the basics of content monetisation without income guarantees.'],
  ['Work from your phone', 'Explore workflows designed to be approachable on mobile.'],
];
export default async function HomePage() {
  const products = await getStoreProducts();
  const skillsOffer = products.find((product) => product.slug === 'skills');
  return <main id="top" className="home-main"><div className="shell storefront-preview-note"><p className="auth-error" role="status">Storefront preview only: accounts, checkout, order history, and admin actions are unavailable.</p></div>
    <header className="site-header"><Link className="brand" href="#top"><span className="brand-mark"><Play size={17} fill="currentColor"/></span><span>ClipWins <b>Academy</b></span></Link><nav className="desktop-nav" aria-label="Main navigation"><Link href="#examples">Examples</Link><Link href="#skills">Skills</Link><Link href="#videos">Video Library</Link><Link href="#learn">Curriculum</Link><Link href="#pricing">Pricing</Link><Link href="#faq">FAQ</Link></nav><div className="header-account-links"><Link href="/auth/signin"><span className="account-label">Account</span><UserRound className="account-icon" size={18}/></Link><Link className="button button-small button-primary header-cta" href="#pricing">Browse products <ArrowUpRight size={15}/></Link></div><MobileNavigation/></header>

    <section className="hero shell"><div className="hero-copy"><div className="announcement"><span className="live-dot"/> YOUR SHORT-FORM CONTENT STARTS HERE</div><h1>Make animated videos that <span className="gradient-text">get views.</span></h1><div className="hero-highlights"><span>8 VIDEO NICHES</span><span>BEGINNER-FRIENDLY</span></div><p className="hero-lead">Learn 8 niches of animated videos for YouTube Shorts and Instagram Reels — or get a library of ready-to-post content and start creating.</p>    <div className="hero-actions"><Link className="button button-primary" href="#pricing">Browse products — from ₹199 <ArrowRight size={18}/></Link><Link className="button button-ghost" href="#examples">See example videos <ArrowUpRight size={17}/></Link></div><div className="hero-proof"><span><Check size={15}/> 8 short-form niches</span><span><Check size={15}/> Beginner-friendly lessons</span><span><Check size={15}/> Shorts &amp; Reels formats</span><span><Check size={15}/> Example videos to explore</span></div></div>
      <div className="hero-art"><div className="hero-media-stack"><div className="hero-stats-banner"><span className="hero-stats-group"><strong>912M+</strong><span>views</span></span><span className="hero-stats-divider" aria-hidden="true"/><span className="hero-stats-group"><strong>1.4M+</strong><span>followers</span></span><span className="hero-stats-divider" aria-hidden="true"/><span className="hero-stats-label">in 6 weeks<sup aria-hidden="true">★</sup></span></div><div className="hero-media-frame"><HeroVideo src="/examples/in-this-town-giant-optimized.mp4" poster="/examples/in-this-town-giant-poster.jpg" label="Animated story: In This Town, the GIANT Only Moves in the DARK"/><span className="hero-media-caption">IN THIS TOWN · THE GIANT</span></div></div></div>
    </section>

    <section className="section shell" id="examples">
      <SectionTitle eyebrow="THE CREATOR TOOLKIT" title="Videos like these." description="Explore the styles and formats you can learn to create or discover in the library."/>
      <ExampleVideos/>
    </section>

    <section className="section section-soft" id="skills"><div className="shell"><SectionTitle eyebrow="THE SKILLS" title="Pick a niche. Learn to make it." description="Eight short-form video styles to explore, understand and build your own content around."/><div className="niche-grid">{skillsNiches.map(([name, desc], i) => <article className="niche-card" key={name}><div className="niche-number">NICHE {String(i + 1).padStart(2, '0')} <span>{['✦','☾','↗','♡','ⓘ','◉','✿','◎'][i]}</span></div><h3>{name}</h3><p>{desc}</p><div className="niche-line"/></article>)}</div></div></section>

    <section className="section shell" id="videos"><SectionTitle eyebrow="THE VIDEO LIBRARY" title="One ZIP. 8 video niches." description="A collection of ready-to-post short-form video content organised into categories."/><div className="library-panel"><div className="library-intro"><div className="zip-icon"><Download size={27}/></div><div><span className="eyebrow">READY-TO-POST COLLECTION</span><h3>Find your next video.</h3><p>Browse content by category and build a consistent posting routine.</p></div></div><div className="category-grid">{libraryCategories.map(([name, count], i) => <div className="category-item" key={name}><span className="category-icon">{['🐾','⚡','🌙','✦','🎨','💡','〰','🎵'][i]}</span><div><b>{name}</b>{count && <small>{count} videos</small>}</div><ArrowUpRight size={16}/></div>)}</div></div></section>

    <section className="section section-soft" id="learn"><div className="shell"><SectionTitle eyebrow="A SIMPLE SYSTEM" title="Learn. Post. Grow." description="A straightforward path from learning a format to publishing your content."/><div className="steps-grid">{steps.map(({icon: Icon, title, text}, i) => <article className="step-card" key={title}><span className="step-count">0{i+1}</span><div className="step-icon"><Icon size={23}/></div><h3>{title}</h3><p>{text}</p></article>)}</div><div className="bundle-banner"><div><span className="eyebrow">WANT THE COMPLETE SET?</span><h3>Get the skills and the library together.</h3><p>One bundle. Both ways to get creating.</p></div><Link href="/products/bundle" className="button button-primary">Explore Bundle — ₹599 <ArrowRight size={17}/></Link></div></div></section>

    <section className="section shell" id="inside"><SectionTitle eyebrow="WHAT YOU’LL GET OUT OF IT" title="What you’ll be able to do."/><div className="benefit-grid">{benefits.map(([title, desc], i) => <div className="benefit" key={title}><span className="benefit-icon">{['✦','▶','↗','◎','₹','▣'][i]}</span><div><h3>{title}</h3><p>{desc}</p></div></div>)}</div></section>

    <section className="section pricing-section" id="pricing">
      <div className="shell">
        <SectionTitle eyebrow="CLIPWINS ACADEMY" title="Explore the catalogue." description="Browse product previews. Purchases are unavailable until identity and persistence providers are configured."/>
        {skillsOffer && <article className="creator-offer-card">
          <span className="creator-offer-label">THE SKILLS · 8 NICHES</span>
          <h3>The Skills — 8 Niches</h3>
          <p className="creator-offer-description">{skillsOffer.description}</p>
          <div className="creator-offer-price">{formatINR(skillsOffer.price)} <small>listed price</small></div>
          <p className="creator-offer-subnote">Catalogue price preview</p>
          <ul className="creator-offer-list">
            {skillsNiches.map(([name]) => <li key={name}><Check size={17}/><span>{name}</span></li>)}
          </ul>
          <Link className="button button-primary creator-offer-cta" href="/products/skills">Explore The Skills <ArrowUpRight size={20}/></Link>
        </article>}
        <p className="creator-offer-trust"><ShieldCheck size={16}/> Static catalogue preview <span>·</span> Checkout unavailable</p>
      </div>
    </section>

    <section className="section shell faq-section" id="faq"><SectionTitle eyebrow="GOOD TO KNOW" title="Questions? Answered." description="A few things you might want to know before getting started."/><FAQ/></section>

    <section className="final-cta"><div className="shell final-cta-inner"><span className="eyebrow">YOUR NEXT VIDEO STARTS HERE</span><h2>Your first video can go up <span className="gradient-text">today.</span></h2><p>Choose your starting point and take the first step towards creating short-form videos.</p><Link className="button button-primary" href="#pricing">Browse products <ArrowRight size={18}/></Link></div></section>

    <footer className="site-footer"><div className="shell footer-main"><div><Link className="brand" href="#top"><span className="brand-mark"><Play size={17} fill="currentColor"/></span><span>ClipWins <b>Academy</b></span></Link><p>Learn, create and publish short-form animated videos.</p></div><div className="footer-links"><Link href="#skills">The Skills</Link><Link href="#videos">Video Library</Link><Link href="#pricing">Pricing</Link><Link href="#faq">FAQ</Link></div><div className="footer-links"><Link href="/terms">Terms of Service</Link><Link href="/privacy">Privacy Policy</Link><Link href="/contact">Contact Us</Link></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} ClipWins Academy. All rights reserved.</span><span>Made for creators.</span></div></footer>
    <div className="mobile-buy"><span>From <b>₹199</b></span><Link className="button button-primary" href="#pricing">Browse products <ArrowRight size={16}/></Link></div>
  </main>;
}
