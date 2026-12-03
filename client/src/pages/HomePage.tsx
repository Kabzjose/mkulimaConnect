import { useEffect, useState } from 'react';
import { ArrowRight, Search, ShieldCheck, TrendingUp, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get('/products', { params: { q: query || undefined, category: category || undefined } }); setProducts(data); }
    catch { setProducts([]); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [category]);
  return <main>
    <section className="hero"><div className="hero-content"><div className="eyebrow"><span/> FARM TO MARKET, WITHOUT THE MIDDLEMAN</div><h1>Good food deserves<br/><em>a fair journey.</em></h1><p>Discover fresh produce directly from Kenyan farmers. Better prices for buyers, better opportunities for growers.</p>
      <div className="hero-actions"><a href="#marketplace" className="button">Explore produce <ArrowRight size={17}/></a><Link to="/register" className="button button-outline">Start selling</Link></div>
      <div className="hero-stats"><div><strong>Direct</strong><span>farmer connections</span></div><div><strong>Fair</strong><span>market access</span></div><div><strong>Local</strong><span>fresh produce</span></div></div></div>
      <div className="hero-visual"><div className="hero-photo"><img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=85" alt="Lush green farmland"/><div className="photo-note"><span className="note-icon">✳</span><div><b>Grown with care</b><small>From Kenyan farms</small></div></div></div><div className="floating-card"><span className="floating-icon"><TrendingUp size={18}/></span><div><b>Fairer trade</b><small>Closer connections</small></div></div></div>
    </section>
    <section className="benefits"><div><span><ShieldCheck/></span><div><b>Buy with confidence</b><small>Know who grows your food</small></div></div><div><span><Truck/></span><div><b>Source locally</b><small>Discover nearby produce</small></div></div><div><span><TrendingUp/></span><div><b>Fair opportunities</b><small>More market access for farmers</small></div></div></section>
    <section className="market-section" id="marketplace"><div className="section-heading"><div><div className="eyebrow dark">THE MARKETPLACE</div><h2>Fresh from the farm</h2><p>Browse produce listed by farmers around you.</p></div><Link to="/market-prices" className="text-link">View market prices <ArrowRight size={16}/></Link></div>
      <div className="filters"><div className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&void load()} placeholder="Search produce or location..."/><button onClick={()=>void load()}>Search</button></div><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option><option>Vegetables</option><option>Fruits</option><option>Cereals</option><option>Tubers</option></select></div>
      {loading ? <div className="empty-state">Loading fresh produce…</div> : products.length ? <div className="product-grid">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div> : <div className="empty-state">No listings found. Start the API and seed the database, or try another search.</div>}
    </section>
    <section className="farmer-cta"><div><div className="eyebrow">GROW YOUR MARKET</div><h2>Your harvest deserves<br/>a wider audience.</h2><p>List your produce, connect with buyers and take control of your sales.</p><Link to="/register" className="button button-light">Join as a farmer <ArrowRight size={17}/></Link></div><div className="cta-mark">M<span>✳</span></div></section>
  </main>;
}
