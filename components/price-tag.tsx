import { COURSE_PRICING } from '@/lib/pricing';
import { formatINR } from '@/lib/utils';

export function PriceTag({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`price-tag${compact ? ' price-tag-compact' : ''}`}>
      <span className="price-tag-original">
        <span className="price-tag-sr-only">Original price: </span>
        <s>{formatINR(COURSE_PRICING.originalPrice)}</s>
      </span>
      <span className="price-tag-current">
        <span className="price-tag-sr-only">Now: </span>
        {formatINR(COURSE_PRICING.currentPrice)}
      </span>
      {!compact && <span className="price-tag-discount">{COURSE_PRICING.discountPercent}% off</span>}
    </span>
  );
}
