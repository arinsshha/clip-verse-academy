import { COURSE_PRICING } from '@/lib/pricing';

export const downloadableProduct = {
  slug: 'skills',
  name: 'The Skills Pack',
  amountPaise: COURSE_PRICING.currentPrice * 100,
} as const;
