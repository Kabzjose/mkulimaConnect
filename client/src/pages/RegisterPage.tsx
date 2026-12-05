import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShoppingBasket,
  Sprout,
  Tractor,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { getFriendlyErrorMessage } from '../utils/errors';

/** Split-screen registration page with interactive Buyer/Farmer role selector cards. */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'BUYER' as 'BUYER' | 'FARMER',
    location: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        location: form.location.trim(),
        phone: form.phone.trim(),
      });
      navigate('/dashboard');
    } catch (err) {
      setError(
        getFriendlyErrorMessage(err, {
          fallback: 'We couldn’t create your account right now. Please check your details and try again.',
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-140px)] bg-[#f7faf5] px-[5%] py-10 lg:py-14">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 overflow-hidden rounded-3xl border border-[#e2eae0] bg-white shadow-[0_24px_60px_-24px_rgba(23,63,43,0.18)] lg:grid-cols-12">
        {/* Visual Onboarding Panel */}
        <div className="relative flex flex-col justify-between bg-forest p-8 text-white sm:p-10 lg:col-span-5">
          <img
            src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1000&q=80"
            alt="Fresh vegetables from Kenyan farms"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-forest/85 via-forest/90 to-[#0f2b1c]" />

          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-[#c7e5b3]">
                <Sprout className="h-5 w-5" />
              </span>
              MkulimaConnect
            </Link>

            <h2 className="mt-8 font-display text-2xl font-extrabold leading-snug sm:text-3xl">
              {form.role === 'FARMER'
                ? 'Sell your harvest straight to local buyers.'
                : 'Source fresh produce directly from Kenyan farms.'}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#cce0ca]">
              {form.role === 'FARMER'
                ? 'Publish available stock in minutes, manage incoming orders, and build buyer trust with verified reviews.'
                : 'Browse active farm listings across counties, compare market benchmarks, and place orders directly.'}
            </p>
          </div>

          <ul className="relative mt-8 space-y-3.5 text-sm text-[#dcebd9]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a9d68e]" />
              No account setup fees or middleman markups
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a9d68e]" />
              Dedicated dashboard tailored to your role
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a9d68e]" />
              Access live regional market price benchmarks
            </li>
          </ul>
        </div>

        {/* Registration Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
            Join the marketplace
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#152d1f] sm:text-3xl">
            Create your account
          </h1>
          <p className="mt-1.5 text-[15px] text-[#5f6f63]">
            Choose how you want to use MkulimaConnect and fill in your details.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-[#f2d6cf] bg-[#fff5f2] px-4 py-3 text-sm font-semibold text-[#a63d2c]">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {/* Role Selector Cards */}
            <div>
              <span className="block text-sm font-bold text-[#3f4f43]">I want to</span>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role: 'BUYER' }))}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                    form.role === 'BUYER'
                      ? 'border-forest bg-[#f1f7ef] ring-1 ring-forest'
                      : 'border-[#dde5da] bg-white hover:border-[#bfd0b9]'
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                      form.role === 'BUYER'
                        ? 'bg-forest text-white'
                        : 'bg-[#edf4ea] text-leaf'
                    }`}
                  >
                    <ShoppingBasket className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-extrabold text-[#17281e]">
                      Buy produce
                    </p>
                    <p className="mt-0.5 text-xs text-[#5f6f63]">
                      Order direct from local farms
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role: 'FARMER' }))}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                    form.role === 'FARMER'
                      ? 'border-forest bg-[#f1f7ef] ring-1 ring-forest'
                      : 'border-[#dde5da] bg-white hover:border-[#bfd0b9]'
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                      form.role === 'FARMER'
                        ? 'bg-forest text-white'
                        : 'bg-[#edf4ea] text-leaf'
                    }`}
                  >
                    <Tractor className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-extrabold text-[#17281e]">
                      Sell my produce
                    </p>
                    <p className="mt-0.5 text-xs text-[#5f6f63]">
                      List harvests & manage orders
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold text-[#3f4f43]">
                Full name
                <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                  <UserRound className="h-4 w-4 shrink-0 text-[#7a897d]" />
                  <input
                    name="name"
                    required
                    value={form.name}
                    onChange={change}
                    placeholder="e.g. Wanjiku Kamau"
                    className="w-full bg-transparent text-[15px] font-normal text-[#17281e] outline-none placeholder:text-[#96a498]"
                  />
                </div>
              </label>

              <label className="block text-sm font-bold text-[#3f4f43]">
                Email address
                <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                  <Mail className="h-4 w-4 shrink-0 text-[#7a897d]" />
                  <input
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={change}
                    placeholder="you@example.com"
                    className="w-full bg-transparent text-[15px] font-normal text-[#17281e] outline-none placeholder:text-[#96a498]"
                  />
                </div>
              </label>
            </div>

            <label className="block text-sm font-bold text-[#3f4f43]">
              Password (minimum 8 characters)
              <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                <Lock className="h-4 w-4 shrink-0 text-[#7a897d]" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  required
                  value={form.password}
                  onChange={change}
                  placeholder="Create a strong password"
                  className="w-full bg-transparent text-[15px] font-normal text-[#17281e] outline-none placeholder:text-[#96a498]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((show) => !show)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#728276] hover:text-forest"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold text-[#3f4f43]">
                County / Location
                <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                  <MapPin className="h-4 w-4 shrink-0 text-[#7a897d]" />
                  <input
                    name="location"
                    value={form.location}
                    onChange={change}
                    placeholder="e.g. Murang’a"
                    className="w-full bg-transparent text-[15px] font-normal text-[#17281e] outline-none placeholder:text-[#96a498]"
                  />
                </div>
              </label>

              <label className="block text-sm font-bold text-[#3f4f43]">
                Phone number <span className="font-normal text-[#748078]">(required)</span>
                <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                  <Phone className="h-4 w-4 shrink-0 text-[#7a897d]" />
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    value={form.phone}
                    onChange={change}
                    placeholder="e.g. 0712 345 678"
                    className="w-full bg-transparent text-[15px] font-normal text-[#17281e] outline-none placeholder:text-[#96a498]"
                  />
                </div>
                <span className="mt-1 block text-xs font-normal text-[#748078]">Shared after an order is confirmed. Use 0712 345 678 or include your country code.</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3.5 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-[#113020] disabled:opacity-60"
            >
              {busy ? 'Creating account…' : 'Create account'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#5f6f63]">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-forest hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
