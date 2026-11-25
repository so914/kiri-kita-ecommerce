function toDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function promotionFormValues(promotion) {
  return {
    promotionPercent: promotion?.discountPercent ?? '',
    promotionStartsAt: toDateTimeInput(promotion?.startsAt),
    promotionEndsAt: toDateTimeInput(promotion?.endsAt),
  };
}

function appendPromotion(formData, form) {
  const values = [form.promotionPercent, form.promotionStartsAt, form.promotionEndsAt]
    .map((value) => String(value || '').trim());
  const hasPromotion = values.some(Boolean);
  let promotionPercent = '';
  let promotionStartsAt = '';
  let promotionEndsAt = '';

  if (hasPromotion) {
    const percent = Number(form.promotionPercent);
    if (!Number.isInteger(percent) || percent < 1 || percent > 99) {
      throw new Error('Promotion percentage must be a whole number between 1 and 99');
    }
    if (!form.promotionStartsAt || !form.promotionEndsAt) {
      throw new Error('Promotion start and end dates are required');
    }

    const startsAt = new Date(form.promotionStartsAt);
    const endsAt = new Date(form.promotionEndsAt);
    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || startsAt >= endsAt) {
      throw new Error('Promotion end date must be after its start date');
    }

    promotionPercent = String(percent);
    promotionStartsAt = startsAt.toISOString();
    promotionEndsAt = endsAt.toISOString();
  }

  formData.append('promotionPercent', promotionPercent);
  formData.append('promotionStartsAt', promotionStartsAt);
  formData.append('promotionEndsAt', promotionEndsAt);
}

export { appendPromotion, promotionFormValues };
