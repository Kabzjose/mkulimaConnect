import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageSquarePlus,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Star,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/auth-context';
import type { Order, Product, Review } from '../types';
import {
  formatKes,
  formatListingAge,
  formatShortDate,
  getCategoryBadgeClass,
  getCategoryFallbackImage,
  getInitials,
  getProductImage,
} from '../utils/produce';
import { getFriendlyErrorMessage } from '../utils/errors';

/** Product detail view with live order total calculation, stock updates, and farmer reviews. */
export default function ProductPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [imgSrc, setImgSrc] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [quantity, setQuantity] = useState('1');
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderNotice, setOrderNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadReviews = useCallback(async (farmerId: string) => {
    setReviewsLoading(true);
    try {
      const { data } = await api.get<Review[]>(`/reviews/farmer/${farmerId}`);
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setLoadError('');
    setOrderNotice(null);

    try {
      const { data } = await api.get<Product>(`/products/${id}`);
      setProduct(data);
      setImgSrc(getProductImage(data));
      const maxQty = Number(data.quantity);
      if (Number.isFinite(maxQty) && maxQty > 0 && maxQty < 1) {
        setQuantity(String(maxQty));
      } else {
        setQuantity('1');
      }
      const farmerId = data.farmer?.id || data.farmerId;
      if (farmerId) void loadReviews(farmerId);
    } catch (err) {
      setProduct(null);
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        setNotFound(true);
      } else {
        setLoadError(
          getFriendlyErrorMessage(err, {
            fallback: 'We couldn’t load this produce listing right now. Please try again.',
          }),
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id, loadReviews]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  // Check if the authenticated buyer has at least one COMPLETED order with this farmer.
  useEffect(() => {
    const farmerId = product?.farmer?.id || product?.farmerId;
    if (!user || user.role !== 'BUYER' || !farmerId) {
      setCanReview(false);
      return;
    }

    api
      .get<Order[]>('/orders')
      .then(({ data }) => {
        const hasCompleted = Array.isArray(data) && data.some(
          (order) => order.farmerId === farmerId && order.status === 'COMPLETED',
        );
        setCanReview(hasCompleted);
        const existingReview = reviews.find((item) => item.buyerId === user.id);
        if (existingReview) {
          setRating(existingReview.rating);
          setComment(existingReview.comment || '');
        }
      })
      .catch(() => setCanReview(false));
  }, [user, product, reviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const availableQty = Number(product?.quantity ?? 0);
  const unitPrice = Number(product?.price ?? 0);
  const isOutOfStock = !Number.isFinite(availableQty) || availableQty <= 0 || product?.status === 'SOLD_OUT';
  const numericQuantity = Number(quantity);
  const validQuantity = Number.isFinite(numericQuantity) && numericQuantity > 0 ? numericQuantity : 0;
  const orderTotal = validQuantity * unitPrice;

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || validQuantity <= 0) return;

    setOrderBusy(true);
    setOrderNotice(null);
    try {
      const { data } = await api.post<{ remainingStock: string | number }>('/orders', {
        productId: product.id,
        quantity: validQuantity,
      });
      const nextStock = Number(data.remainingStock);
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              quantity: data.remainingStock,
              status: nextStock <= 0 ? 'SOLD_OUT' : prev.status,
            }
          : prev,
      );
      if (nextStock > 0 && validQuantity > nextStock) {
        setQuantity(String(nextStock));
      }
      navigate('/dashboard#orders');
    } catch (err) {
      setOrderNotice({
        type: 'error',
        text: getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t place your order right now. Please check the quantity and try again.',
        }),
      });
    } finally {
      setOrderBusy(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const farmerId = product?.farmer?.id || product?.farmerId;
    if (!farmerId) return;

    setReviewBusy(true);
    setReviewNotice(null);
    try {
      await api.post('/reviews', {
        farmerId,
        rating,
        comment: comment.trim() || undefined,
      });
      setReviewNotice({
        type: 'success',
        text: 'Thank you! Your farmer review has been saved.',
      });
      await loadReviews(farmerId);
    } catch (err) {
      setReviewNotice({
        type: 'error',
        text: getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t save your review right now. Please try again.',
        }),
      });
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-[1180px] px-[5%] py-12 lg:px-0">
        <div className="h-5 w-36 animate-pulse rounded-md bg-[#e8efe5]" />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="h-[420px] animate-pulse rounded-3xl bg-[#e8efe5] lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-6 w-28 animate-pulse rounded-full bg-[#e8efe5]" />
            <div className="h-10 w-3/4 animate-pulse rounded-lg bg-[#e8efe5]" />
            <div className="h-20 w-full animate-pulse rounded-xl bg-[#f1f5ef]" />
            <div className="h-44 w-full animate-pulse rounded-2xl bg-[#f1f5ef]" />
          </div>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-[1180px] px-[5%] py-16 lg:px-0">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#f2d6cf] bg-[#fff8f6] p-10 text-center">
          <h1 className="font-display text-2xl font-extrabold text-[#3f1c16]">
            Unable to load listing
          </h1>
          <p className="mt-2 text-sm text-[#7f534b]">{loadError}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadProduct()}
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-[#cfdccc] bg-white px-5 py-3 text-sm font-bold text-forest"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to marketplace
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !product) {
    return (
      <main className="mx-auto max-w-[1180px] px-[5%] py-16 lg:px-0">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#e4ebe1] bg-[#f8faf6] p-10 text-center">
          <h1 className="font-display text-2xl font-extrabold text-forest">Listing not found</h1>
          <p className="mt-2 text-sm text-[#67776b]">
            This produce listing may have been removed or is no longer available.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to marketplace
          </Link>
        </div>
      </main>
    );
  }

  const farmerName = product.farmer?.name || 'Local farmer';
  const farmerId = product.farmer?.id || product.farmerId;
  const isOwner = Boolean(user && farmerId && user.id === farmerId);

  return (
    <main className="mx-auto max-w-[1180px] px-[5%] py-10 pb-20 lg:px-0 lg:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-bold text-[#526a57] transition-colors hover:bg-[#f2f7f0] hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to marketplace
      </Link>

      {/* Main Product Showcase */}
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#e4ebe1] bg-[#edf2ea] shadow-sm">
            <img
              src={imgSrc || getProductImage(product)}
              alt={product.name}
              onError={() => {
                const fallback = getCategoryFallbackImage(product.category);
                if (imgSrc !== fallback) setImgSrc(fallback);
              }}
              className="h-[340px] w-full object-cover sm:h-[440px]"
            />
            <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-forest shadow-sm backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-leaf" />
                {formatListingAge(product.createdAt)}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm backdrop-blur-sm ${
                  isOutOfStock
                    ? 'bg-stone-900/90 text-white'
                    : 'bg-[#173f2b]/90 text-white'
                }`}
              >
                <PackageCheck className="h-3.5 w-3.5" />
                {isOutOfStock
                  ? 'Sold out'
                  : `${availableQty.toLocaleString('en-KE')} ${product.unit} available`}
              </span>
            </div>
          </div>

          {/* Farmer Profile Card */}
          <div className="mt-5 rounded-2xl border border-[#e4ebe1] bg-[#f8faf6] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest font-display text-sm font-extrabold text-white">
                  {getInitials(farmerName)}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-extrabold text-[#17281e]">
                      {farmerName}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e5f1e2] px-2.5 py-0.5 text-xs font-bold text-forest">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Grower
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-[#5c6b60]">
                    <MapPin className="h-4 w-4 text-leaf" />
                    {product.farmer?.location || product.location}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#e0e9dc] bg-white px-4 py-2.5 text-right">
                <div className="flex items-center justify-end gap-1 font-display text-base font-extrabold text-forest">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {averageRating ?? 'New'}
                </div>
                <p className="text-xs text-[#66766a]">
                  {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase & Info Column */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${getCategoryBadgeClass(product.category)}`}
            >
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f7f2] px-3 py-1 text-sm font-medium text-[#526256]">
              <MapPin className="h-3.5 w-3.5 text-leaf" />
              {product.location}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#152d1f] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-[#526256]">
            {product.description?.trim() || 'Fresh produce listed directly by a local grower for farmgate pickup or direct buyer coordination.'}
          </p>

          <div className="mt-6 flex items-baseline gap-2 rounded-2xl border border-[#e4ebe1] bg-[#f8faf6] px-5 py-4">
            <span className="font-display text-3xl font-extrabold text-forest">
              {formatKes(product.price)}
            </span>
            <span className="text-base font-medium text-[#5f6f63]">/ {product.unit}</span>
          </div>

          {/* Order Box */}
          <div className="mt-6 rounded-2xl border border-[#e1e9de] bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-[#17281e]">
              Place a direct order
            </h2>

            {!user ? (
              <div className="mt-3">
                <p className="text-[15px] text-[#5c6b60]">
                  Log in or create a buyer account to order directly from {farmerName}.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#113020]"
                  >
                    <ShoppingBasket className="h-4 w-4" />
                    Log in to order
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#cfdccc] bg-white px-5 py-3 text-[15px] font-bold text-forest hover:bg-[#f4f8f2]"
                  >
                    Create buyer account
                  </Link>
                </div>
              </div>
            ) : user.role !== 'BUYER' ? (
              <div className="mt-3 rounded-xl border border-[#e5ece2] bg-[#f8faf6] p-4 text-[15px] text-[#526256]">
                {isOwner ? (
                  <p>
                    This is one of your active farm listings. Manage incoming orders and inventory from your{' '}
                    <Link to="/dashboard" className="font-bold text-forest underline">
                      farmer dashboard
                    </Link>
                    .
                  </p>
                ) : (
                  <p>
                    You are signed in as a <strong>{user.role.toLowerCase()}</strong>. Only buyer accounts can place produce orders.
                  </p>
                )}
              </div>
            ) : isOutOfStock ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[15px] font-medium text-amber-900">
                This harvest is currently out of stock. Check back soon or explore similar produce in the marketplace.
              </div>
            ) : (
              <form onSubmit={placeOrder} className="mt-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-[#3f4f43]">
                    <label htmlFor="order-qty">Quantity ({product.unit})</label>
                    <span className="text-[#66766a]">
                      Max {availableQty.toLocaleString('en-KE')} {product.unit}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      id="order-qty"
                      type="number"
                      min="0.01"
                      step="0.01"
                      max={availableQty}
                      required
                      value={quantity}
                      onChange={(e) => {
                        const input = e.currentTarget;
                        const raw = input.value;
                        const normalized = raw.replace(/^0+(?=\d)/, '');
                        if (normalized !== raw) input.value = normalized;
                        setQuantity(normalized);
                      }}
                      className="h-12 w-full rounded-xl border border-[#d9e2d6] px-3.5 text-base font-semibold text-[#17281e] outline-none focus:border-leaf"
                    />
                    {[1, 5, 10]
                      .filter((preset) => preset <= availableQty)
                      .map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setQuantity(String(preset))}
                          className={`h-12 shrink-0 rounded-xl border px-3.5 text-sm font-bold transition-colors ${
                            Number(quantity) === preset
                              ? 'border-forest bg-[#edf5ea] text-forest'
                              : 'border-[#dde5da] bg-[#f8faf6] text-[#556459] hover:border-leaf'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#f6f9f4] px-4 py-3.5 text-[15px]">
                  <span className="text-[#526256]">Estimated order total</span>
                  <strong className="font-display text-xl font-extrabold text-forest">
                    {formatKes(orderTotal)}
                  </strong>
                </div>

                <button
                  type="submit"
                  disabled={orderBusy || validQuantity <= 0 || validQuantity > availableQty}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3.5 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-[#113020] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShoppingBasket className="h-4 w-4" />
                  {orderBusy ? 'Placing order…' : `Place order • ${formatKes(orderTotal)}`}
                </button>
              </form>
            )}

            {orderNotice && (
              <div
                className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                  orderNotice.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'bg-rose-50 text-rose-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {orderNotice.text}
                </span>
                {orderNotice.type === 'success' && (
                  <Link to="/dashboard" className="font-extrabold underline">
                    Go to dashboard
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Farmer Reviews Section */}
      <section className="mt-14 border-t border-[#e8efe5] pt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
              Buyer feedback
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#17281e] sm:text-3xl">
              Reviews for {farmerName}
            </h2>
          </div>

          {averageRating && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e2eae0] bg-[#f8faf6] px-4 py-2 text-sm font-bold text-forest">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span>{averageRating} out of 5</span>
              <span className="text-[#66766a]">({reviews.length} verified reviews)</span>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Review List */}
          <div className="space-y-4 lg:col-span-7">
            {reviewsLoading ? (
              <div className="space-y-3">
                <div className="h-24 animate-pulse rounded-2xl bg-[#f1f5ef]" />
                <div className="h-24 animate-pulse rounded-2xl bg-[#f1f5ef]" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d7e2d3] bg-[#f9fbf8] p-8 text-center">
                <p className="font-display text-lg font-bold text-[#1f3326]">
                  No reviews yet for {farmerName}
                </p>
                <p className="mt-1.5 text-sm text-[#5f6f63]">
                  Buyers can leave a verified rating after completing an order with this grower.
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f2e4] font-display text-xs font-extrabold text-forest">
                        {getInitials(review.buyer?.name)}
                      </span>
                      <div>
                        <p className="text-[15px] font-bold text-[#17281e]">
                          {review.buyer?.name || 'Verified buyer'}
                        </p>
                        <p className="text-xs text-[#66766a]">
                          {formatShortDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5" aria-label={`Rated ${review.rating} out of 5`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-[#dce4d9]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-[15px] leading-relaxed text-[#4f5f53]">
                      {review.comment}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>

          {/* Review Submission Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#e4ebe1] bg-[#f8faf6] p-6">
              <div className="flex items-center gap-2 font-display text-lg font-extrabold text-[#17281e]">
                <MessageSquarePlus className="h-5 w-5 text-leaf" />
                Rate this farmer
              </div>

              {!user ? (
                <p className="mt-2.5 text-sm leading-relaxed text-[#5c6b60]">
                  <Link to="/login" className="font-bold text-forest underline">
                    Log in
                  </Link>{' '}
                  as a buyer after completing an order to share your experience with {farmerName}.
                </p>
              ) : user.role !== 'BUYER' ? (
                <p className="mt-2.5 text-sm leading-relaxed text-[#5c6b60]">
                  Only buyer accounts with completed orders can submit farmer reviews.
                </p>
              ) : !canReview ? (
                <p className="mt-2.5 text-sm leading-relaxed text-[#5c6b60]">
                  Reviews unlock automatically once you have at least one{' '}
                  <strong>completed order</strong> with {farmerName}.
                </p>
              ) : (
                <form onSubmit={submitReview} className="mt-4 space-y-4">
                  <div>
                    <span className="block text-sm font-bold text-[#3f4f43]">Your rating</span>
                    <div className="mt-2 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
                          className="rounded-lg p-1 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              starValue <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#cfd9cb]'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-sm font-bold text-forest">{rating} / 5</span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="farmer-review-comment" className="block text-sm font-bold text-[#3f4f43]">
                      Comment (optional)
                    </label>
                    <textarea
                      id="farmer-review-comment"
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share produce quality, communication, or pickup experience..."
                      className="mt-1.5 w-full rounded-xl border border-[#d9e2d6] bg-white p-3.5 text-[15px] text-[#17281e] outline-none focus:border-leaf"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewBusy}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-forest px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#113020] disabled:opacity-60"
                  >
                    {reviewBusy ? 'Saving review…' : 'Submit review'}
                  </button>

                  {reviewNotice && (
                    <p
                      className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        reviewNotice.type === 'success'
                          ? 'bg-emerald-50 text-emerald-900'
                          : 'bg-rose-50 text-rose-800'
                      }`}
                    >
                      {reviewNotice.text}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
