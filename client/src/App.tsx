import { Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductPage from './pages/ProductPage';
import DashboardPage from './pages/DashboardPage';
import MarketPricesPage from './pages/MarketPricesPage';

export default function App() {
  return <AppLayout><Routes><Route path="/" element={<HomePage/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/><Route path="/products/:id" element={<ProductPage/>}/><Route path="/dashboard" element={<DashboardPage/>}/><Route path="/market-prices" element={<MarketPricesPage/>}/><Route path="*" element={<main className="content-page"><h1>Page not found</h1></main>}/></Routes></AppLayout>;
}
