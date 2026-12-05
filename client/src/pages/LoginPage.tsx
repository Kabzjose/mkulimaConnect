import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { getFriendlyErrorMessage } from '../utils/errors';

/** Split-screen sign-in page with farm storytelling panel, password toggle, and demo quick-fill. */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(
        getFriendlyErrorMessage(err, {
          isAuthAttempt: true,
          fallback: 'We couldn’t log you in right now. Please check your email and password and try again.',
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <main className="min-h-[calc(100vh-140px)] bg-[#f7faf5] px-[5%] py-10 lg:py-14">
      <div className="mx-auto grid max-w-[1060px] grid-cols-1 overflow-hidden rounded-3xl border border-[#e2eae0] bg-white shadow-[0_24px_60px_-24px_rgba(23,63,43,0.18)] lg:grid-cols-12">
        {/* Visual Storytelling Panel */}
        <div className="relative flex flex-col justify-between bg-forest p-8 text-white sm:p-10 lg:col-span-5">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000&q=80"
            alt="Green Kenyan farmland"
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
              Welcome back to fairer farm-to-market trade.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#cce0ca]">
              Manage fresh harvests, track active orders, and benchmark county crop prices in one workspace.
            </p>
          </div>

          <ul className="relative mt-8 space-y-3.5 text-sm text-[#dcebd9]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a9d68e]" />
              Direct connections between growers and buyers
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a9d68e]" />
              Real-time order confirmations and stock updates
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a9d68e]" />
              Verified buyer reviews after completed orders
            </li>
          </ul>
        </div>

        {/* Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <p className="text-xs font-extrabold uppercase tracking-[1.6px] text-[#5e7a63]">
            Welcome back
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#152d1f] sm:text-3xl">
            Log in to your account
          </h1>
          <p className="mt-1.5 text-[15px] text-[#5f6f63]">
            Enter your email and password to open your dashboard.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-[#f2d6cf] bg-[#fff5f2] px-4 py-3 text-sm font-semibold text-[#a63d2c]">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-bold text-[#3f4f43]">
              Email address
              <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                <Mail className="h-4 w-4 shrink-0 text-[#7a897d]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-[15px] font-normal text-[#17281e] outline-none placeholder:text-[#96a498]"
                />
              </div>
            </label>

            <label className="block text-sm font-bold text-[#3f4f43]">
              Password
              <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border border-[#d9e2d6] bg-white px-3.5 focus-within:border-leaf">
                <Lock className="h-4 w-4 shrink-0 text-[#7a897d]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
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

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3.5 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-[#113020] disabled:opacity-60"
            >
              {busy ? 'Logging in…' : 'Log in'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Quick-fill demo credentials */}
          <div className="mt-6 rounded-2xl border border-[#e6ede3] bg-[#f8faf6] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5e7463]">
              Try a demo account
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('farmer@mkulimaconnect.local', 'Farmer123!')}
                className="rounded-lg border border-[#d5e1d1] bg-white px-3.5 py-2 text-sm font-semibold text-forest transition-colors hover:bg-[#edf5ea]"
              >
                Use Demo Farmer
              </button>
              <button
                type="button"
                onClick={() => fillDemo('buyer@mkulimaconnect.local', 'Buyer123!')}
                className="rounded-lg border border-[#d5e1d1] bg-white px-3.5 py-2 text-sm font-semibold text-forest transition-colors hover:bg-[#edf5ea]"
              >
                Use Demo Buyer
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[#5f6f63]">
            New to MkulimaConnect?{' '}
            <Link to="/register" className="font-bold text-forest hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
