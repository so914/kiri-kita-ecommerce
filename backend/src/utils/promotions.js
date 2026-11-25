function getActivePromotion(product, now = new Date()) {
    const promotion = product?.promotion;
    const discountPercent = Number(promotion?.discountPercent);
    const startsAt = new Date(promotion?.startsAt);
    const endsAt = new Date(promotion?.endsAt);

    if(!Number.isInteger(discountPercent)||discountPercent<1||discountPercent>99
        ||Number.isNaN(startsAt.getTime())||Number.isNaN(endsAt.getTime())
        ||startsAt>now||endsAt<=now){
        return null;
    }

    return {
        discountPercent,
        startsAt,
        endsAt,
        promotionalPrice:Math.round(product.price*(100-discountPercent)/100),
    };
}

function withActivePromotion(product, now = new Date()) {
    const activePromotion=getActivePromotion(product,now);
    const {promotion:storedPromotion,...data}=product;

    return {
        ...data,
        promotion:activePromotion
            ?{
                discountPercent:activePromotion.discountPercent,
                startsAt:activePromotion.startsAt,
                endsAt:activePromotion.endsAt,
            }
            :null,
        promotionalPrice:activePromotion?.promotionalPrice??null,
    };
}

function getProductPrice(product, now = new Date()) {
    return getActivePromotion(product,now)?.promotionalPrice??product.price;
}

module.exports={getActivePromotion,withActivePromotion,getProductPrice};
