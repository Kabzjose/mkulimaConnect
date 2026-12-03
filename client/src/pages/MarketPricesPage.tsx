import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Info,
  MapPin,
  RefreshCw,
  Search,
  Sprout,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import api from '../services/api';
import type { MarketPrice } from '../types';
import { formatKes, formatShortDate } from '../utils/produce';
import { getFriendlyErrorMessage } from '../utils/errors';

/** Market intelligence board with crop/county filters, Recharts price comparison, and responsive tables. */
export default function MarketPricesPage() {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [countyFilter, setCountyFilter] = useState('');
  const [cropFilter, setCropFilter] = useState('');

  const loadPrices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<MarketPrice[]>('/market-prices');
      setPrices(Array.isArray(data) ? data : []);
    } catch (err) {
      setPrices([]);
      setError(
        getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t load market prices right now. Please try again shortly.',
        }),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPrices();
  }, [loadPrices]);

  const counties = useMemo(
    () => Array.from(new Set(prices.map((p) => p.county).filter(Boolean))).sort((a, b) => a.localeCompare(b)),
    [prices],
  );

  const crops = useMemo(
    () => Array.from(new Set(prices.map((p) => p.crop).filter(Boolean))).sort((a, b) => a.localeCompare(b)),
    [prices],
  );

  const filteredPrices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prices.filter((row) => {
      if (countyFilter && row.county !== countyFilter) return false;
      if (cropFilter && row.crop !== cropFilter) return false;
      if (
        q &&
        !row.crop.toLowerCase().includes(q) &&
        !row.market.toLowerCase().includes(q) &&
        !row.county.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [prices, search, countyFilter, cropFilter]);

  const chartData = useMemo(
    () =>
      filteredPrices.slice(0, 12).map((row) => ({
        label: `${row.crop} (${row.market.replace(/\s*Market$/i, '')})`,
        price: Number(row.price),
        crop: row.crop,
        market: row.market,
        unit: row.unit,
      })),
    [filteredPrices],
  );

  const uniqueMarketsCount = useMemo(
    () => new Set(prices.map((p) => `${p.market}-${p.county}`)).size,
    [prices],
  );

  const hasFilters = Boolean(search.trim() || countyFilter || cropFilter);

  const resetFilters = () => {
    setSearch('');
    setCountyFilter('');
    setCropFilter('');
  };

  return (
    <main className="mx-auto max-w-[1180px] px-[5%] py-10 pb-20 lg:px-0 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
            Market intelligence
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#152d1f] sm:text-4xl">
            Know your market.
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#5c6b60]">
            Compare indicative crop prices across Kenyan regional markets to price your harvest fairly or benchmark buyer offers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void loadPrices()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d6e1d2] bg-white px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-[#f4f8f2]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/#marketplace"
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#113020]"
          >
            Browse listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm">
          <div>
            <span className="text-sm font-semibold text-[#5f6f63]">Crops tracked</span>
            <strong className="mt-1 block font-display text-2xl font-extrabold text-forest">
              {loading ? '—' : crops.length}
            </strong>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4e6] text-leaf">
            <Sprout className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm">
          <div>
            <span className="text-sm font-semibold text-[#5f6f63]">Regional markets</span>
            <strong className="mt-1 block font-display text-2xl font-extrabold text-forest">
              {loading ? '—' : uniqueMarketsCount}
            </strong>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4e6] text-leaf">
            <Store className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#e4ebe1] bg-white p-5 shadow-sm">
          <div>
            <span className="text-sm font-semibold text-[#5f6f63]">Counties covered</span>
            <strong className="mt-1 block font-display text-2xl font-extrabold text-forest">
              {loading ? '—' : counties.length}
            </strong>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4e6] text-leaf">
            <MapPin className="h-5 w-5" />
          </span>
        </div>
      </section>

      {/* Filters */}
      <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#e5ece2] bg-[#f8faf6] p-3.5 md:flex-row md:items-center">
        <div className="flex h-12 flex-1 items-center gap-2.5 rounded-xl border border-[#dde5d9] bg-white px-4 focus-within:border-leaf">
          <Search className="h-4 w-4 shrink-0 text-[#728376]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, market, or county..."
            aria-label="Search market prices"
            className="w-full min-w-0 bg-transparent text-[15px] text-[#1d2b22] outline-none placeholder:text-[#849486]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="rounded-md p-1 text-[#78887b] hover:bg-[#f0f5ee]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:flex md:items-center">
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            aria-label="Filter by crop"
            className="h-12 rounded-xl border border-[#dde5d9] bg-white px-3.5 text-sm font-medium text-[#39483d] outline-none focus:border-leaf"
          >
            <option value="">All crops</option>
            {crops.map((crop) => (
              <option key={crop} value={crop}>
                {crop}
              </option>
            ))}
          </select>

          <select
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value)}
            aria-label="Filter by county"
            className="h-12 rounded-xl border border-[#dde5d9] bg-white px-3.5 text-sm font-medium text-[#39483d] outline-none focus:border-leaf"
          >
            <option value="">All counties</option>
            {counties.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#edf4ea] px-4 text-sm font-bold text-forest hover:bg-[#dfebd9]"
            >
              <X className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>
      </section>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f2d6cf] bg-[#fff6f4] px-5 py-4 text-[15px] text-[#9c3625]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadPrices()}
            className="rounded-lg bg-[#9c3625] px-4 py-2 text-sm font-bold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Recharts Price Comparison Chart */}
      <section className="mt-6 rounded-2xl border border-[#e4ebe1] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#17281e]">
              <TrendingUp className="h-5 w-5 text-leaf" />
              Price comparison across markets
            </h2>
            <p className="text-sm text-[#5f6f63]">
              Showing up to 12 matching market records in KSh per unit
            </p>
          </div>
          <span className="text-sm font-semibold text-[#5f6f63]">
            {filteredPrices.length} {filteredPrices.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        <div className="mt-5 h-64 w-full">
          {loading ? (
            <div className="h-full animate-pulse rounded-xl bg-[#f1f5ef]" />
          ) : chartData.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[#dce5d8] bg-[#f9fbf8] px-4 text-center">
              <p className="text-base font-semibold text-[#3a4b3f]">No market price records to chart</p>
              <p className="mt-1 text-sm text-[#5f6f63]">
                {hasFilters ? 'Try clearing your crop or county filters.' : 'Regional market benchmarks haven’t been posted yet. Please check back later.'}
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2ea" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#5c6c60' }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={chartData.length > 5 ? -18 : 0}
                  textAnchor={chartData.length > 5 ? 'end' : 'middle'}
                  height={chartData.length > 5 ? 56 : 34}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#6c7b70' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${Number(val).toLocaleString('en-KE')}`}
                />
                <Tooltip
                  formatter={(value: number, _name: string, item: { payload?: { unit?: string } }) => [
                    `${formatKes(value)} / ${item.payload?.unit || 'kg'}`,
                    'Indicative price',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #dce6d7',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="price" fill="#2f7547" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Price Records Table (Desktop) + Cards (Mobile) */}
      <section className="mt-6 rounded-2xl border border-[#e4ebe1] bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-[#17281e]">
          Recorded market benchmarks
        </h2>

        {loading ? (
          <div className="mt-4 space-y-3">
            <div className="h-12 animate-pulse rounded-xl bg-[#f1f5ef]" />
            <div className="h-12 animate-pulse rounded-xl bg-[#f1f5ef]" />
            <div className="h-12 animate-pulse rounded-xl bg-[#f1f5ef]" />
          </div>
        ) : filteredPrices.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#dce5d8] bg-[#f9fbf8] p-10 text-center">
            <p className="font-display text-base font-bold text-[#1f3326]">
              No matching market prices found
            </p>
            <p className="mt-1.5 text-sm text-[#5f6f63]">
              {hasFilters
                ? 'Adjust your search or filter selections to see more markets.'
                : 'No regional market prices are available yet. Please check back soon.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8efe5] text-xs font-bold uppercase tracking-wider text-[#5f6f63]">
                    <th className="py-3.5 pr-4">Crop</th>
                    <th className="py-3.5 pr-4">Market</th>
                    <th className="py-3.5 pr-4">County</th>
                    <th className="py-3.5 pr-4">Indicative price</th>
                    <th className="py-3.5 text-right">Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ec]">
                  {filteredPrices.map((row) => (
                    <tr key={row.id} className="hover:bg-[#fafcf9]">
                      <td className="py-4 pr-4 font-display text-[15px] font-bold text-[#17281e]">
                        {row.crop}
                      </td>
                      <td className="py-4 pr-4 text-[#4f5f53]">{row.market}</td>
                      <td className="py-4 pr-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#edf4ea] px-3 py-1 text-xs font-semibold text-forest">
                          <MapPin className="h-3.5 w-3.5 text-leaf" />
                          {row.county}
                        </span>
                      </td>
                      <td className="py-4 pr-4 font-display text-[15px] font-extrabold text-forest">
                        {formatKes(row.price)}{' '}
                        <span className="text-sm font-normal text-[#66766a]">/ {row.unit}</span>
                      </td>
                      <td className="py-4 text-right text-[#5f6f63]">
                        {formatShortDate(row.recordedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mt-4 grid grid-cols-1 gap-3 md:hidden">
              {filteredPrices.map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-[#e6ede3] bg-[#fbfcfa] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-display text-base font-extrabold text-[#17281e]">
                      {row.crop}
                    </strong>
                    <span className="rounded-full bg-[#edf4ea] px-2.5 py-0.5 text-xs font-bold text-forest">
                      {row.county}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#5c6b60]">
                    <MapPin className="h-4 w-4 text-leaf" />
                    {row.market}
                  </p>
                  <div className="mt-3 flex items-baseline justify-between border-t border-[#edf2ea] pt-3">
                    <strong className="font-display text-base font-extrabold text-forest">
                      {formatKes(row.price)}{' '}
                      <span className="text-sm font-normal text-[#66766a]">/ {row.unit}</span>
                    </strong>
                    <span className="text-xs text-[#66766a]">
                      {formatShortDate(row.recordedAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#dce7d6] bg-[#f4f8f2] px-5 py-4 text-sm leading-relaxed text-[#385c3f]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
        <span>
          Indicative prices reflect recent market snapshots recorded on MkulimaConnect and should be used as a reference guide alongside direct farmer negotiations.
        </span>
      </div>
    </main>
  );
}
