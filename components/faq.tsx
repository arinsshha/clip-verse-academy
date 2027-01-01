'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqs } from '@/lib/catalog';
export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return <div className="faq-list">{faqs.map(([q, a], i) => <div className={`faq-item ${open === i ? 'open' : ''}`} key={q}><button className="faq-question" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>{q}<ChevronDown size={19}/></button>{open === i && <p className="faq-answer">{a}</p>}</div>)}</div>;
}
