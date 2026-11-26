import { useCallback, useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import ShopNotice from '../../components/ShopNotice';
import ShopSpinner from '../../components/ShopSpinner';
import ProductPrice from '../../components/ProductPrice';
import Stars, { StarInput } from '../../components/Stars';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';
import { deleteReview, getShopProduct, saveReview } from '../../services/shopService';

function ProductPage() {
  const { id } = useParams();
  const { user, token, logout } = useAuth();
  const { addItem } = useCart();
  const { t, tError, tCategory, formatDate } = useI18n();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');

  const loadProduct = useCallback(async () => {
    try {
      const response = await getShopProduct(id);
      setProduct(response.data);
      setError('');
    } catch (err) {
      setError(tError(err));
    } finally {
      setLoading(false);
    }
  }, [id, tError]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const myReview = product && user ? product.reviews.find((review) => String(review.userId) === String(user.id)) : null;

  useEffect(() => {
    setRating(myReview ? myReview.rating : 0);
    setComment(myReview ? myReview.comment : '');
  }, [myReview]);

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
  };

  const handleReview = async (event) => {
    event.preventDefault();
    setReviewMessage('');
    setReviewError('');
    if (rating < 1) {
      setReviewError(t('product.chooseRating'));
      return;
    }
    try {
      await saveReview(token, id, { rating, comment });
      setReviewMessage(t('product.thanks'));
      await loadProduct();
    } catch (err) {
      if (err.status === 401) logout();
      setReviewError(tError(err));
    }
  };

  const handleDeleteReview = async () => {
    setReviewMessage('');
    setReviewError('');
    try {
      await deleteReview(token, id);
      setRating(0);
      setComment('');
      await loadProduct();
    } catch (err) {
      if (err.status === 401) logout();
      setReviewError(tError(err));
    }
  };

  if (loading) return <ShopSpinner label={t('product.loading')} />;
  if (!product) return <ShopNotice type="error" message={error || t('product.notFound')} />;

  const outOfStock = product.stock < 1;

  return (
    <div className="space-y-16">
      <Link to="/" className="inline-block text-sm font-medium text-muted hover:text-ink">
        ← {t('product.back')}
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col-reverse gap-4 sm:flex-row">
          {product.images?.length > 1 ? (
            <div className="flex gap-3 sm:flex-col">
              {product.images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setImageIndex(index)}
                  className={`h-20 w-16 shrink-0 overflow-hidden bg-mist ${index === imageIndex ? 'outline outline-1 outline-ink' : 'opacity-70 hover:opacity-100'}`}
                >
                  <img src={imageUrl(image)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
          <div className="relative flex-1 bg-mist">
            {product.images?.[imageIndex] ? (
              <img
                src={imageUrl(product.images[imageIndex])}
                alt={product.name}
                className={`aspect-[4/5] w-full object-cover ${outOfStock ? 'opacity-50' : ''}`}
              />
            ) : (
              <div className="heading flex aspect-[4/5] w-full items-center justify-center text-9xl text-line">
                {product.name.charAt(0).toUpperCase()}
              </div>
            )}
            {outOfStock ? (
              <span className="absolute left-0 top-6 bg-ink px-4 py-1.5 text-sm font-semibold text-white">{t('product.out')}</span>
            ) : null}
          </div>
        </div>

        <div className="space-y-6">
          <p className="text-xs uppercase tracking-wider text-muted">{tCategory(product.category)}</p>
          <h1 className="heading text-3xl sm:text-4xl">{product.name}</h1>
          <Stars value={product.rating.average} count={product.rating.count} />
          <ProductPrice
            price={product.price}
            promotionalPrice={product.promotionalPrice}
            discountPercent={product.promotion?.discountPercent}
            className="text-3xl font-bold"
          />
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{product.description}</p>
          <hr className="border-line" />
          <p className={`text-sm font-medium ${outOfStock ? 'text-accent' : ''}`}>
            {outOfStock ? t('product.out') : t('product.inStock', { count: product.stock })}
          </p>

          {!outOfStock ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center bg-mist">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="flex h-12 w-12 items-center justify-center hover:bg-line"
                  aria-label="-"
                >
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="flex h-12 w-12 items-center justify-center hover:bg-line"
                  aria-label="+"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button type="button" onClick={handleAdd} className="btn h-12 flex-1 sm:flex-none sm:px-12">
                {t('product.add')}
              </button>
            </div>
          ) : null}

          {added ? (
            <ShopNotice type="success" title={t('product.addedTitle')} message={t('product.addedMessage')} />
          ) : null}
          {added ? (
            <Link to="/panier" className="link-line inline-block text-sm font-semibold">
              {t('product.viewCart')}
            </Link>
          ) : null}
        </div>
      </div>

      <section className="space-y-8">
        <h2 className="heading text-2xl sm:text-3xl">{t('product.reviews')}</h2>

        {user ? (
          <form onSubmit={handleReview} className="max-w-2xl space-y-4 bg-mist p-6">
            <p className="font-semibold">{myReview ? t('product.reviewEdit') : t('product.reviewNew')}</p>
            <StarInput value={rating} onChange={setRating} />
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows="3"
              maxLength="1000"
              placeholder={t('product.commentPlaceholder')}
              className="input"
            />
            {reviewMessage ? <ShopNotice type="success" message={reviewMessage} /> : null}
            {reviewError ? <ShopNotice type="error" message={reviewError} /> : null}
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn btn-sm">{t('product.publish')}</button>
              {myReview ? (
                <button type="button" onClick={handleDeleteReview} className="btn btn-outline btn-sm">
                  {t('product.deleteReview')}
                </button>
              ) : null}
            </div>
          </form>
        ) : (
          <p className="text-sm">
            <Link to="/connexion" state={{ from: `/article/${id}` }} className="link-line font-semibold">
              {t('product.loginLink')}
            </Link>
            {t('product.loginRest')}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {product.reviews.length === 0 ? (
            <p className="text-sm text-muted">{t('product.noReviews')}</p>
          ) : (
            product.reviews.map((review) => (
              <div key={review._id} className="space-y-2 bg-mist p-6">
                <Stars value={review.rating} />
                <p className="font-semibold">{review.userName || t('product.anonymous')}</p>
                {review.comment ? <p className="whitespace-pre-line text-sm text-muted">{review.comment}</p> : null}
                <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ProductPage;
