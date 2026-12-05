import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Banknote,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sprout,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/auth-context';
import type { DashboardMetrics, Order, OrderStatus, Product } from '../types';
import {
  formatKes,
  formatShortDate,
  getCategoryFallbackImage,
  getOrderStatusMeta,
  getProductImage,
  PRODUCE_CATEGORIES,
} from '../utils/produce';
import { getFriendlyErrorMessage } from '../utils/errors';

const STATUS_TABS: Array<{ key: 'ALL' | OrderStatus; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'READY', label: 'Ready' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_CHART_COLORS: Record<OrderStatus, string> = {
  PENDING: '#d97706',
  CONFIRMED: '#0284c7',
  READY: '#4f46e5',
  COMPLETED: '#2f7547',
  CANCELLED: '#e11d48',
};

async function compressListingPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 12 * 1024 * 1024) throw new Error('Choose an image smaller than 12 MB.');

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not prepare this image.');

    let scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
    for (let pass = 0; pass < 5; pass += 1) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.78, 0.66, 0.54, 0.44]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        // Keep the JSON request under the API server's default request-size limit.
        if (dataUrl.length <= 75 * 1024) return dataUrl;
      }
      scale *= 0.78;
    }
  } catch {
    throw new Error('This photo could not be read. Choose a JPG, PNG, or WebP image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  throw new Error('This photo could not be compressed. Try choosing a smaller image.');
}

/** Role-aware workspace for farmers and buyers with analytics charts, listings, and order tracking. */
export default function DashboardPage() {
  const { user, updatePhone } = useAuth();
  const location = useLocation();
  const isFarmer = user?.role === 'FARMER';

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const createFormRef = useRef<HTMLElement | null>(null);
  const [phoneDraft, setPhoneDraft] = useState(user?.phone || '');
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneNotice, setPhoneNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Vegetables',
    description: '',
    price: '',
    quantity: '',
    unit: 'kg',
    location: user?.location || '',
    imageUrl: '',
  });
  const [createBusy, setCreateBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoName, setPhotoName] = useState('');
  const [formNotice, setFormNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError('');
    try {
      const requests: [
        Promise<{ data: DashboardMetrics }>,
        Promise<{ data: Order[] }>,
        Promise<{ data: Product[] }> | null,
      ] = [
        api.get<DashboardMetrics>('/analytics/dashboard'),
        api.get<Order[]>('/orders'),
        user.role === 'FARMER' ? api.get<Product[]>('/products/mine') : null,
      ];

      const [metricsRes, ordersRes, productsRes] = await Promise.all([
        requests[0],
        requests[1],
        requests[2] ?? Promise.resolve({ data: [] as Product[] }),
      ]);

      setMetrics(metricsRes.data);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      setMyProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
    } catch (err) {
      setLoadError(
        getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t load your dashboard right now. Please try again in a moment.',
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (location.hash !== '#orders' || loading) return;
    document.getElementById('orders')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash, loading]);

  useEffect(() => {
    if (!showCreateForm) return;
    createFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [showCreateForm]);

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateBusy(true);
    setFormNotice(null);
    try {
      await api.post('/products', {
        name: form.name.trim(),
        category: form.category,
        location: form.location.trim(),
        description: form.description.trim() || undefined,
        price: Number(form.price),
        quantity: Number(form.quantity),
        unit: form.unit,
        imageUrl: form.imageUrl.trim() || undefined,
      });
      setFormNotice({ type: 'success', text: 'Produce listing published to the marketplace.' });
      setForm((prev) => ({
        ...prev,
        name: '',
        description: '',
        price: '',
        quantity: '',
        imageUrl: '',
      }));
      setPhotoName('');
      await loadDashboard();
    } catch (err) {
      setFormNotice({
        type: 'error',
        text: getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t publish your listing. Please check your details and try again.',
        }),
      });
    } finally {
      setCreateBusy(false);
    }
  };

  const handlePhotoSelection = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    setPhotoBusy(true);
    setFormNotice(null);
    try {
      const imageUrl = await compressListingPhoto(file);
      setForm((previous) => ({ ...previous, imageUrl }));
      setPhotoName(file.name);
    } catch (err) {
      setFormNotice({ type: 'error', text: err instanceof Error ? err.message : 'Could not load that photo. Try another image.' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { status: nextStatus });
      await loadDashboard();
    } catch (err) {
      setLoadError(
        getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t update that order right now. Please refresh and try again.',
        }),
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handlePhoneUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    setPhoneBusy(true);
    setPhoneNotice(null);
    try {
      await updatePhone(phoneDraft.trim());
      setPhoneNotice({ type: 'success', text: 'Phone number saved. It will be shared with the other party after an order is confirmed.' });
    } catch (err) {
      setPhoneNotice({
        type: 'error',
        text: getFriendlyErrorMessage(err, { fallback: 'We couldn’t save your phone number. Check the number and try again.' }),
      });
    } finally {
      setPhoneBusy(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const activeOrderCount = useMemo(
    () => orders.filter((order) => ['PENDING', 'CONFIRMED', 'READY'].includes(order.status)).length,
    [orders],
  );

  const completedOrderCount = useMemo(
    () => orders.filter((order) => order.status === 'COMPLETED').length,
    [orders],
  );

  // Build daily order volume & revenue/spend series for the Recharts area chart.
  const trendData = useMemo(() => {
    const byDay = new Map<string, { day: string; amount: number; count: number; sortKey: number }>();
    for (const order of orders) {
      if (order.status === 'CANCELLED') continue;
      const date = new Date(order.createdAt);
      if (Number.isNaN(date.getTime())) continue;
      const key = date.toISOString().slice(0, 10);
      const label = date.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
      const prev = byDay.get(key) ?? { day: label, amount: 0, count: 0, sortKey: date.getTime() };
      prev.amount += Number(order.totalPrice) || 0;
      prev.count += 1;
      byDay.set(key, prev);
    }
    return Array.from(byDay.values())
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(-10);
  }, [orders]);

  // Build status breakdown for the Recharts donut chart.
  const statusBreakdown = useMemo(() => {
    const counts = new Map<OrderStatus, number>();
    for (const order of orders) {
      counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
    }
    return (Array.from(counts.entries()) as Array<[OrderStatus, number]>).map(([status, value]) => ({
      status,
      name: getOrderStatusMeta(status).label,
      value,
      color: STATUS_CHART_COLORS[status],
    }));
  }, [orders]);

  if (!user) {
    return (
      <main className="mx-auto max-w-[1180px] px-[5%] py-16 lg:px-0">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#e4ebe1] bg-[#f8faf6] p-10 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#e7f1e3] text-forest">
            <Sprout className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-forest sm:text-3xl">
            Sign in to view your workspace
          </h1>
          <p className="mt-2 text-base text-[#5c6b60]">
            Access your orders, analytics, and farm produce listings once signed in.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="rounded-xl bg-forest px-5 py-3 text-[15px] font-bold text-white hover:bg-[#113020]"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-[#cfdccc] bg-white px-5 py-3 text-[15px] font-bold text-forest hover:bg-[#f2f7f0]"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1180px] px-[5%] py-10 pb-20 lg:px-0 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
            {isFarmer ? 'Farmer workspace' : 'Buyer workspace'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#152d1f] sm:text-4xl">
            Good day, {user.name.split(' ')[0]}.
          </h1>
          <p className="mt-1.5 text-base text-[#5c6b60]">
            {isFarmer
              ? 'Monitor sales performance, manage produce stock, and fulfill buyer orders.'
              : 'Track your active produce orders and review your marketplace spending.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d6e1d2] bg-white px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-[#f4f8f2]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {isFarmer ? (
            <button
              type="button"
              onClick={() => setShowCreateForm((open) => !open)}
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#113020]"
            >
              <Plus className="h-4 w-4" />
              {showCreateForm ? 'Hide listing form' : 'Add produce listing'}
            </button>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#113020]"
            >
              <ShoppingBag className="h-4 w-4" />
              Browse marketplace
            </Link>
          )}
        </div>
      </div>

      {!user.phone && (
        <form onSubmit={handlePhoneUpdate} className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(250px,auto)] sm:items-end">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#553b10]">Add a phone number to coordinate orders</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#6f5a32]">Your number will only be shared with the other person after an order is confirmed. Use 0712 345 678 or include your country code.</p>
            {phoneNotice && <p className={`mt-2 text-sm font-semibold ${phoneNotice.type === 'success' ? 'text-emerald-800' : 'text-rose-700'}`} role="status">{phoneNotice.text}</p>}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="account-phone">Phone number</label>
            <input
              id="account-phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              value={phoneDraft}
              onChange={(event) => setPhoneDraft(event.target.value)}
              placeholder="0712 345 678"
              className="h-11 min-w-0 rounded-xl border border-amber-300 bg-white px-3.5 text-sm text-[#17281e] outline-none focus:border-amber-500 sm:w-56"
            />
            <button type="submit" disabled={phoneBusy} className="h-11 rounded-xl bg-[#7d5412] px-4 text-sm font-bold text-white hover:bg-[#65430d] disabled:opacity-60">
              {phoneBusy ? 'Saving…' : 'Save number'}
            </button>
          </div>
        </form>
      )}

      {loadError && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f2d6cf] bg-[#fff6f4] px-5 py-4 text-[15px] text-[#9c3625]">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="rounded-lg bg-[#9c3625] px-4 py-2 text-sm font-bold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#5f6f63]">
              {isFarmer ? 'Total listings' : 'Orders placed'}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf4e6] text-leaf">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <strong className="mt-3 block font-display text-2xl font-extrabold text-forest">
            {loading ? '—' : isFarmer ? (metrics?.products ?? myProducts.length) : (metrics?.orders ?? orders.length)}
          </strong>
          <p className="mt-1 text-xs text-[#66766a]">
            {isFarmer
              ? `${myProducts.filter((p) => p.status === 'ACTIVE').length} active in catalog`
              : `${completedOrderCount} completed deliveries`}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#5f6f63]">
              {isFarmer ? 'Orders received' : 'Active orders'}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf4e6] text-leaf">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <strong className="mt-3 block font-display text-2xl font-extrabold text-forest">
            {loading ? '—' : isFarmer ? (metrics?.orders ?? orders.length) : activeOrderCount}
          </strong>
          <p className="mt-1 text-xs text-[#66766a]">
            {isFarmer ? 'Across all produce listings' : 'Pending, confirmed, or ready'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#5f6f63]">
              {isFarmer ? 'Pending fulfillment' : 'Completed orders'}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700">
              {isFarmer ? <Clock className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            </span>
          </div>
          <strong className="mt-3 block font-display text-2xl font-extrabold text-forest">
            {loading ? '—' : isFarmer ? activeOrderCount : completedOrderCount}
          </strong>
          <p className="mt-1 text-xs text-[#66766a]">
            {isFarmer ? 'Orders awaiting next action' : 'Ready for farmer review'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4ebe1] bg-forest p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#cde0cb]">
              {isFarmer ? 'Completed sales' : 'Total spend'}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-[#c7e6b3]">
              <Banknote className="h-4 w-4" />
            </span>
          </div>
          <strong className="mt-3 block font-display text-2xl font-extrabold">
            {loading
              ? '—'
              : formatKes(metrics?.completedSalesKes ?? metrics?.totalSpendKes ?? 0)}
          </strong>
          <p className="mt-1 text-xs text-[#bfd6bd]">
            {isFarmer ? 'Revenue from completed orders' : 'Excludes cancelled orders'}
          </p>
        </div>
      </section>

      {/* Recharts Analytics Row */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#e4ebe1] bg-white p-6 shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#17281e]">
                {isFarmer ? 'Order revenue trend' : 'Order spend trend'}
              </h2>
              <p className="text-sm text-[#5f6f63]">
                Daily non-cancelled order value across your recent activity
              </p>
            </div>
          </div>

          <div className="mt-5 h-60 w-full">
            {trendData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[#dce5d8] bg-[#f9fbf8] px-4 text-center">
                <p className="text-base font-semibold text-[#3a4b3f]">No order trend data yet</p>
                <p className="mt-1 text-sm text-[#5f6f63]">
                  Your chart will populate automatically as orders are placed.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mkulimaRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2f7547" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2f7547" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf2ea" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6c7b70' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#6c7b70' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `${Number(val).toLocaleString('en-KE')}`}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatKes(value), isFarmer ? 'Order value' : 'Spend']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #dce6d7',
                      fontSize: '13px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#173f2b"
                    strokeWidth={2.5}
                    fill="url(#mkulimaRevenueGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e4ebe1] bg-white p-6 shadow-sm lg:col-span-4">
          <h2 className="font-display text-lg font-extrabold text-[#17281e]">
            Orders by status
          </h2>
          <p className="text-sm text-[#5f6f63]">Current fulfillment distribution</p>

          {statusBreakdown.length === 0 ? (
            <div className="mt-5 flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-[#dce5d8] bg-[#f9fbf8] px-4 text-center">
              <p className="text-base font-semibold text-[#3a4b3f]">No orders yet</p>
              <p className="mt-1 text-sm text-[#5f6f63]">
                Status counts appear once you have active or past orders.
              </p>
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                    >
                      {statusBreakdown.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #dce6d7',
                        fontSize: '13px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid w-full grid-cols-2 gap-2">
                {statusBreakdown.map((item) => (
                  <div
                    key={item.status}
                    className="flex items-center justify-between rounded-lg bg-[#f8faf6] px-2.5 py-2 text-xs"
                  >
                    <span className="flex items-center gap-1.5 font-medium text-[#3b4b40]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <strong className="font-display text-forest">{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Farmer: Create Produce Form (Collapsible) */}
      {isFarmer && showCreateForm && (
        <section
          ref={createFormRef}
          id="new-listing"
          className="mt-6 scroll-mt-20 rounded-2xl border border-[#d6e3d1] bg-[#f8faf6] p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#17281e]">
                Publish a new produce listing
              </h2>
              <p className="text-sm text-[#5f6f63]">
                Add harvest details, pricing, and an optional photo URL for buyers.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateListing} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-bold text-[#3f4f43]">
              Produce name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Fresh Roma Tomatoes"
                className="mt-1.5 h-12 w-full rounded-xl border border-[#d9e2d6] bg-white px-3.5 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
              />
            </label>

            <label className="block text-sm font-bold text-[#3f4f43]">
              Farm / pickup location
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Kangema, Murang’a"
                className="mt-1.5 h-12 w-full rounded-xl border border-[#d9e2d6] bg-white px-3.5 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
              />
            </label>

            <label className="block text-sm font-bold text-[#3f4f43]">
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-xl border border-[#d9e2d6] bg-white px-3.5 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
              >
                {PRODUCE_CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold text-[#3f4f43]">
                Price per unit (KSh)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="85"
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#d9e2d6] bg-white px-3.5 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
                />
              </label>

              <label className="block text-sm font-bold text-[#3f4f43]">
                Available stock
                <div className="mt-1.5 flex gap-2">
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="120"
                    className="h-12 w-full rounded-xl border border-[#d9e2d6] bg-white px-3 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
                  />
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    aria-label="Unit"
                    className="h-12 rounded-xl border border-[#d9e2d6] bg-white px-2.5 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
                  >
                    <option>kg</option>
                    <option>bag</option>
                    <option>crate</option>
                    <option>piece</option>
                  </select>
                </div>
              </label>
            </div>

            <div className="sm:col-span-2">
              <p className="text-sm font-bold text-[#3f4f43]">Product photo <span className="font-normal text-[#788578]">(optional)</span></p>
              <div className="mt-1.5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-start">
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-[#526256]">
                    Paste an image URL
                    <span className="mt-1.5 flex h-12 items-center gap-2 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                      <ImageIcon className="h-4 w-4 shrink-0 text-[#79887d]" />
                      <input
                        type="url"
                        value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                        onChange={(e) => {
                          setForm({ ...form, imageUrl: e.target.value });
                          setPhotoName('');
                        }}
                        placeholder="https://example.com/photo.jpg"
                        className="w-full min-w-0 bg-transparent text-[15px] font-normal text-[#17281e] outline-none"
                      />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#526256]">
                    Or choose a photo from your device
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelection}
                      disabled={photoBusy}
                      className="mt-1.5 block w-full cursor-pointer rounded-xl border border-[#d9e2d6] bg-white text-sm text-[#526256] file:mr-3 file:border-0 file:bg-[#eaf2e8] file:px-3 file:py-3 file:text-sm file:font-bold file:text-forest focus:outline-none focus:ring-2 focus:ring-leaf disabled:cursor-wait disabled:opacity-60"
                    />
                  </label>
                  <p className="text-xs text-[#748078]" aria-live="polite">
                    {photoBusy ? 'Preparing your photo…' : photoName ? `Selected: ${photoName}` : 'JPG, PNG, or WebP. Photos are resized automatically.'}
                  </p>
                </div>
                <div>
                  <img
                    src={form.imageUrl.trim() || getCategoryFallbackImage(form.category)}
                    alt="Preview of the produce listing photo"
                    onError={(e) => {
                      e.currentTarget.src = getCategoryFallbackImage(form.category);
                    }}
                    className="h-28 w-full rounded-xl border border-[#d9e2d6] bg-white object-cover"
                  />
                  <p className="mt-1 text-center text-xs text-[#748078]">Photo preview</p>
                </div>
              </div>
            </div>

            <label className="block text-sm font-bold text-[#3f4f43] sm:col-span-2">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe harvest freshness, grading, or pickup instructions..."
                className="mt-1.5 w-full rounded-xl border border-[#d9e2d6] bg-white p-3.5 text-[15px] font-normal text-[#17281e] outline-none focus:border-leaf"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={createBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#113020] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {createBusy ? 'Publishing…' : 'Publish listing'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-xl border border-[#cfdccc] bg-white px-5 py-3 text-sm font-bold text-[#4d5c51] hover:bg-[#f2f6f0]"
              >
                Cancel
              </button>
            </div>
          </form>

          {formNotice && (
            <div
              className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
                formNotice.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900'
                  : 'bg-rose-50 text-rose-800'
              }`}
            >
              {formNotice.text}
            </div>
          )}
        </section>
      )}

      {/* Farmer: My Produce Listings */}
      {isFarmer && (
        <section className="mt-6 rounded-2xl border border-[#e4ebe1] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#17281e]">
                Your produce listings
              </h2>
              <p className="text-sm text-[#5f6f63]">
                Live inventory and pricing published from your farm account
              </p>
            </div>
            {!showCreateForm && (
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf4ea] px-4 py-2.5 text-sm font-bold text-forest hover:bg-[#dfebd9]"
              >
                <Plus className="h-4 w-4" />
                New listing
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-24 animate-pulse rounded-xl bg-[#f1f5ef]" />
              ))}
            </div>
          ) : myProducts.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-[#dce5d8] bg-[#f9fbf8] p-8 text-center">
              <p className="font-display text-base font-bold text-[#1f3326]">
                You haven’t published any produce yet
              </p>
              <p className="mt-1.5 text-sm text-[#5f6f63]">
                Click “Add produce listing” to reach buyers directly.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myProducts.map((item) => {
                const soldOut = item.status === 'SOLD_OUT' || Number(item.quantity) <= 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#e6ede3] bg-[#fbfcfa] p-4 transition-colors hover:border-[#c9d9c4]"
                  >
                    <img
                      src={getProductImage(item)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = getCategoryFallbackImage(item.category);
                      }}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-[15px] font-extrabold text-[#17281e]">
                          {item.name}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            soldOut
                              ? 'bg-stone-200 text-stone-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {soldOut ? 'Sold out' : 'Active'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-bold text-forest">
                        {formatKes(item.price)} / {item.unit}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs text-[#5f6f63]">
                        <span>
                          {Number(item.quantity).toLocaleString('en-KE')} {item.unit} left
                        </span>
                        <Link
                          to={`/products/${item.id}`}
                          className="inline-flex items-center gap-1 font-bold text-leaf hover:underline"
                        >
                          View
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Orders Table */}
      <section id="orders" className="mt-6 scroll-mt-24 rounded-2xl border border-[#e4ebe1] bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#17281e]">
              {isFarmer ? 'Incoming buyer orders' : 'Your produce orders'}
            </h2>
            <p className="text-sm text-[#5f6f63]">
              Filter by status and track every step from order placement to completion
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors ${
                    active
                      ? 'bg-forest text-white'
                      : 'bg-[#f4f7f2] text-[#5c6c60] hover:bg-[#e8f0e4]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          {loading ? (
            <div className="space-y-3">
              <div className="h-12 animate-pulse rounded-xl bg-[#f1f5ef]" />
              <div className="h-12 animate-pulse rounded-xl bg-[#f1f5ef]" />
              <div className="h-12 animate-pulse rounded-xl bg-[#f1f5ef]" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#dce5d8] bg-[#f9fbf8] p-10 text-center">
              <p className="font-display text-base font-bold text-[#1f3326]">
                {statusFilter === 'ALL'
                  ? 'No orders yet'
                  : `No ${statusFilter.toLowerCase()} orders`}
              </p>
              <p className="mt-1.5 text-sm text-[#5f6f63]">
                {isFarmer
                  ? 'Orders placed on your produce listings will appear here.'
                  : 'Browse the marketplace to place your first direct farm order.'}
              </p>
              {!isFarmer && statusFilter === 'ALL' && (
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white"
                >
                  Explore marketplace
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8efe5] text-xs font-bold uppercase tracking-wider text-[#5f6f63]">
                    <th className="py-3.5 pr-4">Produce</th>
                    <th className="py-3.5 pr-4">{isFarmer ? 'Buyer' : 'Farmer'}</th>
                    <th className="py-3.5 pr-4">Quantity</th>
                    <th className="py-3.5 pr-4">Total</th>
                    <th className="py-3.5 pr-4">Date</th>
                    <th className="py-3.5 pr-4">Status</th>
                    {(isFarmer || user.role === 'BUYER') && <th className="py-3.5 text-right">{isFarmer ? 'Actions' : 'Action'}</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ec]">
                  {filteredOrders.map((order) => {
                    const badge = getOrderStatusMeta(order.status);
                    const busy = updatingOrderId === order.id;
                    const counterparty = isFarmer ? order.buyer?.name : order.farmer?.name;
                    const contactPhone = isFarmer ? order.buyer?.phone : order.farmer?.phone;
                    const contactIsAvailable = ['CONFIRMED', 'READY', 'COMPLETED'].includes(order.status);
                    const whatsappNumber = contactPhone?.replace(/\D/g, '');

                    return (
                      <tr key={order.id} className="hover:bg-[#fafcf9]">
                        <td className="py-4 pr-4 font-semibold text-[#17281e]">
                          {order.product ? (
                            <Link
                              to={`/products/${order.productId}`}
                              className="hover:text-leaf hover:underline"
                            >
                              {order.product.name}
                            </Link>
                          ) : (
                            'Produce item'
                          )}
                        </td>
                        <td className="py-4 pr-4 text-[#4f5f53]">
                          <div className="grid min-w-36 gap-1.5">
                            <span>{counterparty || (isFarmer ? 'Buyer' : 'Farmer')}</span>
                            {contactIsAvailable && contactPhone ? (
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                <a href={`tel:${contactPhone}`} className="font-semibold text-blue-800 underline decoration-blue-300 underline-offset-2">{contactPhone}</a>
                                {whatsappNumber && (
                                  <a
                                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello, I’m contacting you about my ${order.product?.name || 'produce'} order.`)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2"
                                  >
                                    <MessageCircle className="mr-1 inline h-3 w-3" />
                                    WhatsApp
                                  </a>
                                )}
                              </div>
                            ) : contactIsAvailable ? (
                              <span className="text-xs text-[#758078]">Phone number not added yet</span>
                            ) : order.status === 'PENDING' ? (
                              <span className="text-xs text-[#758078]">Contact shared after confirmation</span>
                            ) : (
                              <span className="text-xs text-[#758078]">Contact details unavailable</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-[#4f5f53]">
                          {Number(order.quantity).toLocaleString('en-KE')} {order.product?.unit || 'unit'}
                        </td>
                        <td className="py-4 pr-4 font-display font-bold text-forest">
                          {formatKes(order.totalPrice)}
                        </td>
                        <td className="py-4 pr-4 text-[#5f6f63]">
                          {formatShortDate(order.createdAt)}
                        </td>
                        <td className="py-4 pr-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        {(isFarmer || user.role === 'BUYER') && (
                          <td className="py-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              {isFarmer && order.status === 'PENDING' && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleOrderStatus(order.id, 'CONFIRMED')}
                                    className="rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white hover:bg-[#113020] disabled:opacity-50"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleOrderStatus(order.id, 'CANCELLED')}
                                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              {isFarmer && order.status === 'CONFIRMED' && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleOrderStatus(order.id, 'READY')}
                                    className="rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white hover:bg-[#113020] disabled:opacity-50"
                                  >
                                    Mark ready
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleOrderStatus(order.id, 'CANCELLED')}
                                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              {isFarmer && order.status === 'READY' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleOrderStatus(order.id, 'COMPLETED')}
                                  className="rounded-lg bg-leaf px-3 py-1.5 text-xs font-bold text-white hover:bg-forest disabled:opacity-50"
                                >
                                  Complete
                                </button>
                              )}
                              {!isFarmer && order.status === 'PENDING' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => {
                                    if (window.confirm('Cancel this pending order? The reserved stock will be returned to the listing.')) {
                                      void handleOrderStatus(order.id, 'CANCELLED');
                                    }
                                  }}
                                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                >
                                  Cancel order
                                </button>
                              )}
                              {((isFarmer && (order.status === 'COMPLETED' || order.status === 'CANCELLED')) || (!isFarmer && order.status !== 'PENDING')) && (
                                <span className="text-xs text-[#7a897d]">No action</span>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
