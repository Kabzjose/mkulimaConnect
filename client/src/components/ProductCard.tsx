import { MapPin, ShoppingBasket } from 'lucide-react';
import type { Product } from '../types';
import { Link } from 'react-router-dom';

const images: Record<string, string> = {
  Vegetables: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=800&q=80',
  Cereals: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=800&q=80',
  Tubers: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&q=80',
  Fruits: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80',
};
export default function ProductCard({ product }: { product: Product }) {
  return <article className="product-card"><div className="product-image"><img src={product.imageUrl || images[product.category] || images.Vegetables} alt={product.name}/><span className="fresh-tag">Fresh harvest</span></div>
    <div className="product-info"><div className="product-category">{product.category}</div><h3>{product.name}</h3><p className="farmer-name">By {product.farmer?.name || 'Local farmer'}</p><div className="product-location"><MapPin size={14}/>{product.location}</div>
      <div className="product-bottom"><div><strong>KSh {Number(product.price).toLocaleString('en-KE')}</strong><span> / {product.unit}</span></div><Link className="basket-button" to={`/products/${product.id}`} aria-label={`View ${product.name}`}><ShoppingBasket size={18}/></Link></div></div></article>;
}
