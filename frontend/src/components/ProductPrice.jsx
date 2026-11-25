import { useI18n } from '../context/I18nContext';

function ProductPrice({
  price,
  promotionalPrice,
  discountPercent,
  className = '',
  currentClassName = '',
  originalClassName = 'text-muted',
  discountClassName = 'text-accent',
}) {
  const { formatPrice } = useI18n();
  const hasPromotion = Number.isSafeInteger(promotionalPrice)
    && Number.isSafeInteger(price)
    && promotionalPrice < price;

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      <span className={currentClassName}>
        {formatPrice(hasPromotion ? promotionalPrice : price)}
      </span>
      {hasPromotion ? (
        <>
          <del className={`text-sm font-normal ${originalClassName}`}>{formatPrice(price)}</del>
          <span className={`text-xs font-semibold ${discountClassName}`}>-{discountPercent}%</span>
        </>
      ) : null}
    </span>
  );
}

export default ProductPrice;
