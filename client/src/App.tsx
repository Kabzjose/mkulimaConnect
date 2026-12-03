import { Link, Route, Routes } from 'react-router-dom';
import { ArrowLeft, Sprout } from 'lucide-react';
import AppLayout from './layouts/AppLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductPage from './pages/ProductPage';
import DashboardPage from './pages/DashboardPage';
import MarketPricesPage from './pages/MarketPricesPage';

function NotFoundPage() {
  return (
    <main className="mx-auto max-w-[1180px] px-[5%] py-20 lg:px-0">
      <div className="mx-auto max-w-lg rounded-3xl border border-[#e4ebe1] bg-[#f8faf6] p-10 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#e7f1e3] text-forest">
          <Sprout className="h-6 w-6" />
        </span>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
          404 • Page not found
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-forest">
          We couldn’t find that page
        </h1>
        <p className="mt-2 text-base text-[#66766a]">
          The page you requested may have moved or does not exist. Head back to the marketplace to browse fresh produce.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white hover:bg-[#113020]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to marketplace
        </Link>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/market-prices" element={<MarketPricesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  );
}
