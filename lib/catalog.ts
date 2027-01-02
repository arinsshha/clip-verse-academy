import { COURSE_PRICING } from '@/lib/pricing';

export const products = [
  { slug: 'skills', name: 'The Skills Pack', label: 'LEARN THE SKILLS', description: 'Learn to create animated videos across eight popular content niches.', price: COURSE_PRICING.currentPrice, type: 'COURSE' as const, featured: false, bullets: ['8 video niches explained', 'Step-by-step creation workflow', 'Ideas, hooks and editing guidance'] },
  { slug: 'video-library', name: 'Video Library — 8 Categories', label: 'READY-TO-POST LIBRARY', description: 'A ZIP library of 1,000–3,000 ready-to-post videos across eight categories.', price: 499, type: 'DIGITAL_DOWNLOAD' as const, featured: false, bullets: ['8 organised video categories', 'Ready-to-post content collection', 'Download access after purchase'] },
  { slug: 'bundle', name: 'The Complete Bundle', label: 'BEST VALUE', description: 'Get both the skills and the video library together.', price: 599, type: 'BUNDLE' as const, featured: true, bullets: ['Everything in The Skills', 'Everything in the Video Library', 'One simple purchase'] },
];

export const skillsNiches = [
  ['Animated Story Videos', 'Short story videos with characters, scenes and voiceover — hook, story, twist ending.'],
  ['Scary Story Videos', 'Horror narration shorts built on suspense, dark visuals and sound design.'],
  ['Ranking Compilation Videos', '“Ranking…” countdown videos with on-screen text, reactions and sound effects.'],
  ['Motivational Videos', 'Quote and status videos with a strong voice, music and clean visuals.'],
  ['Facts & Knowledge Videos', 'Interesting facts and knowledge presented in short, engaging videos.'],
  ['Kids Cartoon Stories', 'Simple, colourful cartoon story videos made for kids channels.'],
  ['Funny Animal Videos', 'Animal clips edited with captions, zooms and reactions for maximum laughs.'],
  ['AI Voice & Avatar Reels', 'Short-form videos using AI voiceovers and avatar-led presentation.'],
];

export const libraryCategories = [
  ['Funny Animals', '400+'], ['Fails & Funny Moments', ''], ['Scary Stories', '300+'],
  ['Motivational & Quotes', ''], ['Cartoon Stories', '400+'], ['Facts & Knowledge', ''],
  ['Satisfying Videos', '300+'], ['Kids Stories & Rhymes', ''],
];

export const faqs = [
  ['What exactly is included?', 'You can choose the skills course, the video library, or the complete bundle. Each product includes the materials described on its product page.'],
  ['How do I get access after payment?', 'The production version will provide access in your customer dashboard and send an email notification after payment is verified.'],
  ['Is this a one-time payment?', 'The listed prices are catalogue previews only; purchases are currently unavailable.'],
  ['Can I use the videos on YouTube Shorts and Instagram Reels?', 'Check the usage rights and platform terms applicable to each asset before publishing.'],
  ['Do I need expensive equipment?', 'The learning material is designed around creating short-form videos, including workflows that can be done from a phone.'],
  ['Can I buy only the video library?', 'Yes. The Video Library is listed separately for ₹499.'],
  ['What if I want both products?', 'The complete bundle is listed for ₹599.'],
  ['Will I receive updates?', 'Any update policy should be confirmed in the product terms before purchase.'],
  ['How can I contact support?', 'A verified support email address will be added before production launch.'],
];
