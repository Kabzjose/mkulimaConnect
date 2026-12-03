import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { MarketPrice, Product } from '../types';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import { formatKes, PRODUCE_CATEGORIES } from '../utils/produce';
import { getFriendlyErrorMessage } from '../utils/errors';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'stock-desc';

const VALUE_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Direct farmer profiles',
    description: 'Know the grower, county, and stock before you order.',
  },
  {
    icon: TrendingUp,
    title: 'Fair farmgate pricing',
    description: 'Transparent per-unit pricing benchmarked to local markets.',
  },
  {
    icon: Truck,
    title: 'Local & regional sourcing',
    description: 'Filter fresh harvests across Kenyan farming counties.',
  },
  {
    icon: Users,
    title: 'Built for both sides',
    description: 'Dedicated dashboards to track orders from pending to ready.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Browse fresh harvests',
    description: 'Search by crop or county, compare available stock, and check indicative market prices.',
  },
  {
    step: '02',
    icon: ClipboardCheck,
    title: 'Order directly from growers',
    description: 'Pick the exact quantity you need and submit your order straight to the farmer.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Track confirmation & pickup',
    description: 'Farmers confirm and mark orders ready in real time inside their workspace.',
  },
];

/** Public storefront landing page with hero, category filters, marketplace grid, and market snapshot. */
export default function HomePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>([]);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce typing so search updates smoothly without hammering the API.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<Product[]>('/products', {
        params: {
          q: debouncedQuery || undefined,
          category: category || undefined,
        },
      });
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setProducts([]);
      setError(
        getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t load fresh produce listings right now. Please try again in a moment.',
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, category]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    api
      .get<MarketPrice[]>('/market-prices')
      .then(({ data }) => setMarketPrices(Array.isArray(data) ? data.slice(0, 4) : []))
      .catch(() => setMarketPrices([]));
  }, []);

  const availableLocations = useMemo(() => {
    const unique = new Set(products.map((item) => item.location).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered = locationFilter
      ? products.filter((item) => item.location.toLowerCase() === locationFilter.toLowerCase())
      : products;

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
      if (sortBy === 'stock-desc') return Number(b.quantity) - Number(a.quantity);
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
    return sorted;
  }, [products, locationFilter, sortBy]);

  const hasActiveFilters = Boolean(query.trim() || category || locationFilter);
  const spotlightPrice = marketPrices[0];

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setCategory('');
    setLocationFilter('');
    setSortBy('newest');
  };

  return (
    <main className="bg-white text-[#1d2b22]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f6f9f4] via-white to-white">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-12 px-[5%] py-12 lg:grid-cols-12 lg:gap-14 lg:px-0 lg:py-20">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#dce7d6] bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[1.4px] text-forest shadow-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-leaf" />
              Farm to market • Kenya
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[#152d1f] sm:text-5xl lg:text-[58px]">
              Good food deserves{' '}
              <span className="text-[#54884c]">a fair journey.</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#526256] sm:text-[17px]">
              Discover fresh produce straight from Kenyan growers. Transparent farmgate prices for buyers, wider market reach for farmers—without the middleman.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#113020]"
              >
                Explore produce
                <ArrowRight className="h-4 w-4" />
              </a>

              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#cfdccc] bg-white px-6 py-3.5 text-[15px] font-bold text-forest transition-colors hover:border-forest hover:bg-[#f4f8f2]"
                >
                  Open dashboard
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#cfdccc] bg-white px-6 py-3.5 text-[15px] font-bold text-forest transition-colors hover:border-forest hover:bg-[#f4f8f2]"
                >
                  Start selling
                </Link>
              )}
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#e7eee4] pt-6 sm:gap-8">
              <div>
                <strong className="block font-display text-2xl font-extrabold text-forest sm:text-[26px]">
                  {loading ? '—' : products.length}
                </strong>
                <span className="text-sm text-[#5f6f63]">Active listings</span>
              </div>
              <div>
                <strong className="block font-display text-2xl font-extrabold text-forest sm:text-[26px]">
                  {loading ? '—' : Math.max(availableLocations.length, 1)}
                </strong>
                <span className="text-sm text-[#5f6f63]">Sourcing regions</span>
              </div>
              <div>
                <strong className="block font-display text-2xl font-extrabold text-forest sm:text-[26px]">
                  4
                </strong>
                <span className="text-sm text-[#5f6f63]">Produce categories</span>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative h-[340px] overflow-hidden rounded-3xl border border-[#e3ebe0] bg-[#e9f0e6] shadow-[0_24px_60px_-20px_rgba(23,63,43,0.22)] sm:h-[430px]">
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=85"
                alt="Lush green farmland in Kenya"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10291b]/65 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
                <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4e6] text-leaf">
                    <Sprout className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-forest">
                      Grown with care
                    </p>
                    <p className="text-xs text-[#5f6f63]">
                      Direct from local Kenyan farms
                    </p>
                  </div>
                </div>

                {spotlightPrice ? (
                  <Link
                    to="/market-prices"
                    className="flex items-center gap-3 rounded-2xl bg-[#173f2b]/95 px-4 py-3 text-white shadow-lg backdrop-blur-sm transition-transform hover:-translate-y-0.5"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-[#c8e7b2]">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#b7d6a5]">
                        {spotlightPrice.market}
                      </p>
                      <p className="font-display text-sm font-extrabold text-white">
                        {spotlightPrice.crop}: {formatKes(spotlightPrice.price)} / {spotlightPrice.unit}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="hidden items-center gap-2.5 rounded-2xl bg-[#173f2b]/90 px-4 py-3 text-white shadow-lg backdrop-blur-sm sm:flex">
                    <TrendingUp className="h-4 w-4 text-[#b7d6a5]" />
                    <span className="text-sm font-semibold">0% middleman markup</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-y border-[#eaf0e7] bg-[#f8faf6]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-6 px-[5%] py-7 sm:grid-cols-2 lg:grid-cols-4 lg:px-0">
          {VALUE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e7f1e3] text-leaf">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-[15px] font-bold text-[#17281e]">
                    {pillar.title}
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#5c6b60]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category Quick Filter Strip */}
      <section className="mx-auto max-w-[1180px] px-[5%] pt-14 lg:px-0">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
              Browse by category
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#17281e] sm:text-3xl">
              What are you sourcing today?
            </h2>
          </div>
          {category && (
            <button
              type="button"
              onClick={() => setCategory('')}
              className="self-start text-sm font-bold text-leaf hover:underline sm:self-auto"
            >
              Show all categories
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-5">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
              category === ''
                ? 'border-forest bg-forest text-white shadow-md'
                : 'border-[#e4ebe1] bg-[#f9fbf8] text-[#1c2f23] hover:border-[#c3d5bd] hover:bg-white'
            }`}
          >
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl ${
                category === '' ? 'bg-white/15 text-[#c7e6b3]' : 'bg-[#e8f2e4] text-leaf'
              }`}
            >
              <Sprout className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <p className="font-display text-[15px] font-extrabold">All produce</p>
              <p
                className={`mt-0.5 text-xs ${
                  category === '' ? 'text-white/80' : 'text-[#5f6f63]'
                }`}
              >
                Full farm catalog
              </p>
            </div>
          </button>

          {PRODUCE_CATEGORIES.map((item) => {
            const active = category.toLowerCase() === item.name.toLowerCase();
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setCategory(active ? '' : item.name)}
                className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-forest bg-forest text-white shadow-md'
                    : 'border-[#e4ebe1] bg-white text-[#1c2f23] hover:-translate-y-0.5 hover:border-[#c3d5bd] hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <img
                    src={item.fallbackImage}
                    alt={item.name}
                    className="h-10 w-10 rounded-xl object-cover ring-1 ring-black/5"
                  />
                  <ArrowRight
                    className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
                      active ? 'text-[#c7e6b3]' : 'text-[#8aa08e]'
                    }`}
                  />
                </div>
                <div className="mt-4">
                  <p className="font-display text-[15px] font-extrabold">{item.name}</p>
                  <p
                    className={`mt-0.5 line-clamp-1 text-xs ${
                      active ? 'text-white/80' : 'text-[#5f6f63]'
                    }`}
                  >
                    {item.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Marketplace Catalog */}
      <section className="mx-auto max-w-[1180px] px-[5%] py-14 lg:px-0 lg:py-16" id="marketplace">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
              The marketplace
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#17281e]">
              Fresh from the farm
            </h2>
            <p className="mt-1.5 text-base text-[#5c6b60]">
              Browse active harvests listed directly by verified local growers.
            </p>
          </div>

          <Link
            to="/market-prices"
            className="inline-flex items-center gap-1.5 text-[15px] font-bold text-leaf hover:text-forest"
          >
            View county market prices
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Filter & Sort Bar */}
        <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-[#e5ece2] bg-[#f8faf6] p-3.5 lg:flex-row lg:items-center">
          <div className="flex h-12 flex-1 items-center gap-2.5 rounded-xl border border-[#dde5d9] bg-white px-4 focus-within:border-leaf">
            <Search className="h-4 w-4 shrink-0 text-[#728376]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void loadProducts()}
              placeholder="Search tomatoes, maize, Murang’a..."
              aria-label="Search produce or location"
              className="w-full min-w-0 bg-transparent text-[15px] text-[#1d2b22] outline-none placeholder:text-[#849486]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDebouncedQuery('');
                }}
                aria-label="Clear search"
                className="rounded-md p-1 text-[#78887b] hover:bg-[#f0f5ee] hover:text-forest"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="shrink-0 rounded-lg bg-forest px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#113020]"
            >
              Search
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:items-center">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="h-12 rounded-xl border border-[#dde5d9] bg-white px-3.5 text-sm font-medium text-[#39483d] outline-none focus:border-leaf"
            >
              <option value="">All categories</option>
              {PRODUCE_CATEGORIES.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by location"
              className="h-12 rounded-xl border border-[#dde5d9] bg-white px-3.5 text-sm font-medium text-[#39483d] outline-none focus:border-leaf"
            >
              <option value="">All locations</option>
              {availableLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort listings"
              className="h-12 rounded-xl border border-[#dde5d9] bg-white px-3.5 text-sm font-medium text-[#39483d] outline-none focus:border-leaf"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="stock-desc">Most stock available</option>
            </select>
          </div>
        </div>

        {/* Active Filter Summary */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#5f6f63]">
          <span>
            {loading
              ? 'Loading fresh produce...'
              : `Showing ${visibleProducts.length} ${visibleProducts.length === 1 ? 'listing' : 'listings'}`}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full bg-[#edf4ea] px-3 py-1 font-semibold text-forest transition-colors hover:bg-[#dfebd9]"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {/* Grid / Loading / Error / Empty States */}
        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center rounded-2xl border border-[#f2d6cf] bg-[#fff8f6] px-6 py-12 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fde7e1] text-[#a63d2c]">
                <RefreshCw className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-[#3f1c16]">
                Could not load produce listings
              </h3>
              <p className="mt-1.5 max-w-md text-[15px] text-[#7f534b]">{error}</p>
              <button
                type="button"
                onClick={() => void loadProducts()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#113020]"
              >
                <RefreshCw className="h-4 w-4" />
                Retry connection
              </button>
            </div>
          ) : visibleProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#d5e0d0] bg-[#f9fbf8] px-6 py-14 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e7f1e3] text-leaf">
                <Sprout className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-[#17281e]">
                {hasActiveFilters
                  ? 'No produce matches your current filters'
                  : 'No active listings available yet'}
              </h3>
              <p className="mt-1.5 max-w-md text-[15px] text-[#5c6b60]">
                {hasActiveFilters
                  ? 'Try clearing your search terms or switching to another category or county.'
                  : 'No produce is listed right now. Check back soon or be the first farmer to post a harvest.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#113020]"
                  >
                    Clear all filters
                  </button>
                )}
                <Link
                  to={user?.role === 'FARMER' ? '/dashboard' : '/register'}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#cfdccc] bg-white px-5 py-3 text-sm font-bold text-forest transition-colors hover:bg-[#f2f7f0]"
                >
                  {user?.role === 'FARMER' ? 'List your harvest' : 'Become a seller'}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Live Market Snapshot */}
      {marketPrices.length > 0 && (
        <section className="border-y border-[#eaf0e7] bg-[#f7faf5]">
          <div className="mx-auto max-w-[1180px] px-[5%] py-14 lg:px-0">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
                  Market pulse
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#17281e] sm:text-3xl">
                  Indicative county market prices
                </h2>
              </div>
              <Link
                to="/market-prices"
                className="inline-flex items-center gap-1.5 text-[15px] font-bold text-leaf hover:text-forest"
              >
                Explore full price board
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {marketPrices.map((row) => (
                <div
                  key={row.id}
                  className="rounded-2xl border border-[#e3ebe0] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-extrabold text-[#17281e]">
                      {row.crop}
                    </span>
                    <span className="rounded-full bg-[#edf4ea] px-2.5 py-0.5 text-xs font-bold text-forest">
                      {row.county}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#5c6b60]">
                    <MapPin className="h-4 w-4 text-leaf" />
                    {row.market}
                  </p>
                  <div className="mt-4 flex items-baseline justify-between border-t border-[#eff4ec] pt-3">
                    <strong className="font-display text-lg font-extrabold text-forest">
                      {formatKes(row.price)}
                    </strong>
                    <span className="text-sm text-[#66766a]">per {row.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="mx-auto max-w-[1180px] px-[5%] py-16 lg:px-0">
        <div className="max-w-xl">
          <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
            Simple workflow
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#17281e]">
            From harvest to order in three steps
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#e5ece2] bg-[#fbfcfa] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e8f2e4] text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#d6e3d1]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#17281e]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5c6b60]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Farmer CTA */}
      <section className="mx-auto max-w-[1180px] px-[5%] pb-20 lg:px-0">
        <div className="relative overflow-hidden rounded-3xl bg-forest px-7 py-10 text-white shadow-xl sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#387f4f]/30 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[1.4px] text-[#c7e5b3]">
                <Sprout className="h-4 w-4" />
                Grow your market
              </div>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Your harvest deserves a wider audience.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#cde0cb]">
                List available stock in minutes, connect directly with buyers, and confirm incoming orders from one clean workspace.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-[#dcebd9]">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#a9d68e]" />
                  Direct buyer orders
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#a9d68e]" />
                  County price benchmarks
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#a9d68e]" />
                  Real-time order tracking
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                to={user?.role === 'FARMER' ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-[15px] font-extrabold text-forest shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#f2f8ef]"
              >
                {user?.role === 'FARMER' ? 'Go to farmer dashboard' : 'Join as a farmer'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
