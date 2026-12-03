import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';

export default function ProductPage() {
  const {id}=useParams(); const {user}=useAuth(); const navigate=useNavigate();
  const [product,setProduct]=useState<Product|null>(null); const [quantity,setQuantity]=useState(1); const [message,setMessage]=useState('');
  useEffect(()=>{api.get(`/products/${id}`).then(r=>setProduct(r.data)).catch(()=>setProduct(null));},[id]);
  const order=async()=>{if(!user){navigate('/login');return;}try{await api.post('/orders',{productId:id,quantity});setMessage('Order placed successfully. View it in your dashboard.');}catch(e:any){setMessage(e?.response?.data?.message||'Could not place order.');}};
  if(!product)return <main className="content-page"><p>Loading product or listing not found.</p><Link to="/">Back to marketplace</Link></main>;
  return <main className="content-page"><Link to="/" className="back-link"><ArrowLeft size={16}/> Back to marketplace</Link><div className="detail-grid"><img className="detail-image" src={product.imageUrl||'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=1000&q=80'} alt={product.name}/><div className="detail-info"><div className="eyebrow dark">{product.category}</div><h1>{product.name}</h1><p>{product.description||'Fresh produce listed directly by a local farmer.'}</p><h2 className="detail-price">KSh {Number(product.price).toLocaleString('en-KE')} <small>/ {product.unit}</small></h2><p><MapPin size={16}/> {product.location}</p><p>Farmer: <b>{product.farmer?.name}</b></p><p>Available: {Number(product.quantity)} {product.unit}</p>{user?.role==='BUYER'&&<div className="order-controls"><label>Quantity ({product.unit})<input type="number" min="0.01" step="0.01" max={Number(product.quantity)} value={quantity} onChange={e=>setQuantity(Number(e.target.value))}/></label><button className="button" onClick={order}>Place order</button></div>}{message&&<div className="notice">{message}</div>}</div></div></main>;
}
