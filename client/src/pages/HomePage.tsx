import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowRight, Heart, MapPin, Search, SlidersHorizontal, Sprout, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/auth-context';
import api from '../services/api';
import type { Product } from '../types';
import { formatKes, formatListingAge, getCategoryFallbackImage, getProductImage, PRODUCE_CATEGORIES } from '../utils/produce';
import { getFriendlyErrorMessage } from '../utils/errors';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'stock-desc';

export default function HomePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<Product[]>('/products', { params: { q: debouncedQuery || undefined, category: category || undefined } });
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setProducts([]);
      setError(getFriendlyErrorMessage(err, { fallback: 'We couldn’t load produce listings right now. Please try again.' }));
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, category]);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  const locations = useMemo(() => Array.from(new Set(products.map((p) => p.location).filter(Boolean))).sort(), [products]);
  const visibleProducts = useMemo(() => {
    const filtered = products.filter((p) => !locationFilter || p.location.toLowerCase() === locationFilter.toLowerCase());
    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
      if (sortBy === 'stock-desc') return Number(b.quantity) - Number(a.quantity);
      return (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    });
  }, [products, locationFilter, sortBy]);
  const selected = visibleProducts.find((p) => p.id === selectedId) || visibleProducts[0];
  const sellingPath = user ? '/dashboard' : '/register';
  const sellingLabel = !user ? 'Start selling' : user.role === 'FARMER' ? 'Manage listings' : 'Open dashboard';
  useEffect(() => {
    if (selected?.id) {
      setSelectedId(selected.id);
    }
  }, [selected?.id]);

  return (
    <main className="market-workspace">
      <section className="market-intro" aria-labelledby="market-intro-title">
        <div className="market-intro-copy">
          <span className="market-intro-kicker"><Sprout size={15} /> Kenya’s farm-to-market platform</span>
          <h1 id="market-intro-title">A fairer way to buy and sell fresh produce.</h1>
          <p>MkulimaConnect brings Kenyan farmers and buyers together. Farmers can list their harvests, and buyers can find produce, compare prices, and order directly from growers.</p>
          <div className="market-intro-actions">
            <a href="#listings" className="market-intro-primary">Browse produce <ArrowRight size={15} /></a>
            <Link to={sellingPath} className="market-intro-secondary">{sellingLabel}</Link>
          </div>
        </div>
        <div className="market-intro-points" aria-label="How MkulimaConnect helps">
          <div><span>01</span><p><strong>For farmers</strong>List crops with your prices, quantities, and location. Reach buyers and manage incoming orders from your farmer dashboard.</p></div>
          <div><span>02</span><p><strong>For buyers</strong>Browse produce by crop and location, compare prices and availability, then place and track orders directly with farmers.</p></div>
        </div>
      </section>

      <div className="market-toolbar">
        <div className="market-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by product name, type, or farmer…" aria-label="Search produce" />{query && <button onClick={() => setQuery('')} aria-label="Clear search">×</button>}</div>
        <div className="market-toolbar-meta"><span><span className="online-dot" /> Live marketplace</span><Link to="/market-prices"><TrendingUp size={15} /> Market prices</Link></div>
      </div>

      <div className="market-heading-row">
        <div><p className="market-eyebrow"><Sprout size={15} /> Horticulture</p><h1>Horticulture market</h1><p>Fresh produce from growers across Kenya</p></div>
        <Link className="market-sell-link" to={sellingPath}>{sellingLabel} <ArrowRight size={15} /></Link>
      </div>

      <div className="market-filters">
        <label><SlidersHorizontal size={15} /><select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter category"><option value="">All commodities</option>{PRODUCE_CATEGORIES.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} aria-label="Filter location"><option value="">All locations</option>{locations.map((location) => <option key={location} value={location}>{location}</option>)}</select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} aria-label="Sort listings"><option value="newest">Recently listed</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="stock-desc">Most available</option></select>
        <span className="listing-count">{loading ? 'Loading listings…' : `${visibleProducts.length} listings`}</span>
      </div>

      {error && <div className="market-error" role="alert">{error}<button onClick={() => void loadProducts()}>Try again</button></div>}

      <section className="market-columns" id="listings" aria-label="Produce marketplace">
        <div className="listing-column">
          {loading ? <div className="market-empty">Finding fresh listings…</div> : visibleProducts.length === 0 ? <div className="market-empty"><Sprout size={28} /><h2>No listings found</h2><p>Try another search or clear your filters.</p><button onClick={() => { setQuery(''); setCategory(''); setLocationFilter(''); }}>Clear filters</button></div> : visibleProducts.map((product) => (
            <button type="button" key={product.id} className={`market-listing ${selected?.id === product.id ? 'selected' : ''}`} onClick={() => setSelectedId(product.id)} aria-pressed={selected?.id === product.id}>
              <img src={getProductImage(product)} onError={(e) => { e.currentTarget.src = getCategoryFallbackImage(product.category); }} alt={product.name} />
              <span className="listing-copy"><span className="listing-category">{product.category}</span><strong>{product.name}</strong><span className="listing-location"><MapPin size={12} /> {product.location}</span><span className="listing-meta"><span>{formatListingAge(product.createdAt)}</span><span>{Number(product.quantity).toLocaleString('en-KE')} {product.unit} available</span></span></span>
              <span className="listing-price">{formatKes(product.price)}<small>/{product.unit}</small></span>
            </button>
          ))}
        </div>

        <aside className="market-detail">
          {selected ? <>
            <div className="detail-topline"><span>{selected.category}</span><button type="button" aria-label="Save listing"><Heart size={17} /></button></div>
            <img className="detail-photo" src={getProductImage(selected)} onError={(e) => { e.currentTarget.src = getCategoryFallbackImage(selected.category); }} alt={selected.name} />
            <h2>{selected.name}</h2>
            <p className="detail-grower"><MapPin size={14} /> {selected.farmer?.name || 'Verified local farmer'} · {selected.location}</p>
            <div className="detail-price-row"><strong>{formatKes(selected.price)}<small> / {selected.unit}</small></strong><span>{Number(selected.quantity).toLocaleString('en-KE')} {selected.unit} available</span></div>
            <p className="detail-description">{selected.description?.trim() || 'Fresh farmgate produce, available directly from the grower.'}</p>
            <div className="detail-facts"><div><span>Listing age</span><strong>{formatListingAge(selected.createdAt)}</strong></div><div><span>Available stock</span><strong>{Number(selected.quantity).toLocaleString('en-KE')} {selected.unit}</strong></div></div>
            <Link to={`/products/${selected.id}`} className="detail-buy">View listing & order <ArrowRight size={16} /></Link>
            <Link to="/market-prices" className="detail-report"><ArrowDownToLine size={14} /> View local market prices</Link>
          </> : <div className="detail-placeholder"><Sprout size={28} /><p>Select a listing to see its details.</p></div>}
        </aside>
      </section>

      {!user && <section className="market-about" id="about" aria-labelledby="about-title">
        <div className="market-about-heading">
          <p className="market-eyebrow">How MkulimaConnect works</p>
          <h2 id="about-title">Two simple ways to get started</h2>
          <p>Join as a farmer to sell your harvest, or as a buyer to find and order fresh produce directly from growers.</p>
        </div>

        <article className="market-about-path">
          <p className="market-about-role">For farmers</p>
          <h3>Bring your harvest to more buyers</h3>
          <ol>
            <li><span>01</span><div><strong>Create a farmer account</strong><p>Choose the farmer role when you register and add your location.</p></div></li>
            <li><span>02</span><div><strong>List your produce</strong><p>Add the crop, available quantity, unit, price, and pickup location.</p></div></li>
            <li><span>03</span><div><strong>Manage buyer orders</strong><p>Use your dashboard to review orders and update their status.</p></div></li>
          </ol>
        </article>

        <article className="market-about-path">
          <p className="market-about-role">For buyers</p>
          <h3>Find produce and order with confidence</h3>
          <ol>
            <li><span>01</span><div><strong>Create a buyer account</strong><p>Register as a buyer to place and track orders.</p></div></li>
            <li><span>02</span><div><strong>Browse and compare listings</strong><p>Search by produce, compare prices and quantities, and check locations.</p></div></li>
            <li><span>03</span><div><strong>Order directly from a grower</strong><p>Choose a quantity, place your order, and follow its status in your dashboard.</p></div></li>
          </ol>
        </article>

        <div className="market-about-cta"><p>Ready to connect with Kenya’s produce marketplace?</p><Link to="/register">Create your account <ArrowRight size={15} /></Link></div>
      </section>}
    </main>
  );
}
