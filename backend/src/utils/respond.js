const messages={
    REQUIRED_FIELDS:"Name, email and password are required",
    INVALID_EMAIL:"Invalid email address",
    PASSWORD_SHORT:"Password must be at least 8 characters",
    EMAIL_EXISTS:"An account already exists with this email",
    REGISTER_FAILED:"Registration failed, try again later",
    CODE_INVALID:"Invalid or expired code",
    CODE_EXPIRED:"Code expired, request a new one",
    CODE_WRONG:"Wrong code",
    TOO_MANY_ATTEMPTS:"Too many attempts, request a new code",
    VERIFY_FAILED:"Verification failed, try again later",
    RESEND_WAIT:"Wait one minute before requesting a new code",
    SEND_FAILED:"Sending failed, try again later",
    BAD_CREDENTIALS:"Incorrect email or password",
    EMAIL_NOT_VERIFIED:"Confirm your email address first",
    LOGIN_FAILED:"Login failed, try again later",
    LOGIN_SESSION_EXPIRED:"Login session expired, start again",
    AUTH_REQUIRED:"Login required",
    SESSION_INVALID:"Invalid session",
    SESSION_EXPIRED:"Session expired, log in again",
    FORBIDDEN:"Admin access required",
    STATS_FAILED:"Unable to load statistics",
    RATE_LIMIT:"Too many requests, try again in a few minutes",
    LOAD_PRODUCTS_FAILED:"Unable to load products",
    STOREFRONT_SETTINGS_LOAD_FAILED:"Unable to load storefront settings",
    STOREFRONT_SETTINGS_SAVE_FAILED:"Unable to save storefront settings",
    STOREFRONT_HERO_REQUIRED:"Select a product for the homepage hero",
    STOREFRONT_FEATURED_COUNT:"Select four products for the featured section",
    STOREFRONT_FEATURED_DUPLICATES:"Featured products must be different",
    STOREFRONT_PRODUCTS_INVALID:"Selected products must be available and have at least one image",
    INSPIRATION_MEDIA_REQUIRED:"Choose at least one photo or video",
    INSPIRATION_MEDIA_LIMIT:"The inspiration gallery can contain 12 media files at most",
    INSPIRATION_MEDIA_NOT_FOUND:"Inspiration media not found",
    INSPIRATION_MEDIA_SAVE_FAILED:"Unable to save inspiration media",
    INSPIRATION_MEDIA_DELETE_FAILED:"Unable to delete inspiration media",
    NEWSLETTER_EMAIL_INVALID:"Enter a valid email address",
    NEWSLETTER_CONSENT_REQUIRED:"Please consent to receive newsletter updates",
    NEWSLETTER_SUBSCRIBE_FAILED:"Unable to save newsletter subscription",
    PRODUCT_NOT_FOUND:"Product not found",
    RATING_RANGE:"Rating must be between 1 and 5",
    COMMENT_TOO_LONG:"Comment is too long (1000 characters maximum)",
    REVIEW_FAILED:"Unable to save your review",
    REVIEW_DELETE_FAILED:"Unable to delete your review",
    CART_EMPTY:"Your cart is empty",
    CART_INVALID:"Invalid cart",
    PAYMENT_INVALID:"Invalid payment method",
    PAYMENT_AMOUNT_INVALID:"Payment amount must be a positive whole XAF value",
    PAYMENT_CURRENCY_UNSUPPORTED:"The configured payment sandbox does not support XAF",
    PAYMENT_PHONE_INVALID:"Enter a valid Mobile Money phone number",
    PAYMENT_STRIPE_NOT_CONFIGURED:"Stripe test payments are not configured",
    PAYMENT_MOMO_NOT_CONFIGURED:"MTN Mobile Money sandbox is not configured",
    PAYMENT_PROVIDER_UNAVAILABLE:"Payment provider is temporarily unavailable",
    PAYMENT_VERIFICATION_FAILED:"Payment verification failed",
    PAYMENT_FAILED:"Unable to verify payment",
    ADDRESS_REQUIRED:"Recipient, phone, postal code, region, city and address are required",
    PRODUCT_GONE:"A product in your cart no longer exists",
    OUT_OF_STOCK:"Not enough stock",
    ORDER_FAILED:"Unable to place the order",
    ORDERS_LOAD_FAILED:"Unable to load your orders",
};

const languages=["fr","en","ja","zh"];

function fail(res,status,code,extra){
    return res.status(status).json({success:false,code,message:messages[code]||code,...extra});
}

function pickLanguage(value,fallback){
    return languages.includes(value)?value:fallback;
}

module.exports={fail,pickLanguage,languages};
