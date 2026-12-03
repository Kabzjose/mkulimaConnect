import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import api from '../services/api';
import type { MarketPrice } from '../types';

export default function MarketPricesPage() {
  const [prices,setPrices]=useState<MarketPrice[]>([]);
  useEffect(()=>{api.get('/market-prices').then(r=>setPrices(r.data)).catch(()=>setPrices([]));},[]);
  return <main className="content-page"><div className="eyebrow dark">MARKET INTELLIGENCE</div><h1>Know your market.</h1><p className="page-intro">Recent indicative prices recorded for selected markets. These are sample records in the starter database, not a verified live price feed.</p><div className="price-table"><div className="price-table-head"><span>Crop</span><span>Market</span><span>County</span><span>Price / unit</span><span>Recorded</span></div>{prices.map(p=><div className="price-row" key={p.id}><b>{p.crop}</b><span>{p.market}</span><span>{p.county}</span><strong>KSh {Number(p.price).toLocaleString('en-KE')} / {p.unit}</strong><span>{new Date(p.recordedAt).toLocaleDateString()}</span></div>)}{!prices.length&&<p className="empty-state">No market prices available. Run the database seed command.</p>}</div><div className="notice"><TrendingUp size={18}/> Market price information should be refreshed and verified by an authorized administrator before being used for trading decisions.</div></main>;
}
