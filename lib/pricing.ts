const originalPrice = 899;
const currentPrice = 199;

export const COURSE_PRICING = {
  originalPrice,
  currentPrice,
  discountPercent: Math.floor(((originalPrice - currentPrice) / originalPrice) * 100),
} as const;
