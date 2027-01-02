'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Menu, Play, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { PriceTag } from '@/components/price-tag';

const navigationLinks = [
  { label: 'Examples', href: '#examples' },
  { label: 'Curriculum', href: '#learn' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Log in', href: '/auth/signin' },
];

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const menu = isOpen ? createPortal(
    <div className="mobile-nav-menu" id="mobile-nav-menu">
      <nav aria-label="Mobile navigation">
        {navigationLinks.map(({ label, href }) => (
          <Link href={href} key={href} onClick={() => setIsOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="mobile-nav-actions">
        <Link className="button button-primary" href="#pricing" onClick={() => setIsOpen(false)}>
          Browse products — from <PriceTag compact/> <ArrowRight size={17} />
        </Link>
        <Link className="button button-ghost" href="#examples" onClick={() => setIsOpen(false)}>
          <Play size={14} fill="currentColor" /> Watch preview
        </Link>
      </div>
    </div>,
    document.body,
  ) : null;

  return (
    <>
      <div className="mobile-nav">
        <button
          className="mobile-nav-toggle"
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {menu}
    </>
  );
}
