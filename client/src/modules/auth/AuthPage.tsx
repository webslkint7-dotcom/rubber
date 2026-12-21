import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  FlaskConical,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'customer@rubberneu.com', pass: 'Customer@Rubber2026!' },
  { label: 'Editor', email: 'editor@rubberneu.com', pass: 'Editor@Rubber2026!' },
  { label: 'Admin', email: 'admin@rubberneu.com', pass: 'Admin@Rubber2026!' },
];

export function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [accountType, setAccountType] = useState<'customer' | 'writer'>('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordChecks = useMemo(
    () => [
      { label: '8+ characters', ok: password.length >= 8 },
      { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
      { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
      { label: 'Number (0–9)', ok: /[0-9]/.test(password) },
    ],
    [password]
  );

  const isPasswordPolicyMet = passwordChecks.every((c) => c.ok);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  if (user) {
    return <Navigate to="/account" replace />;
  }

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    setConfirmPassword('');
    navigate(next === 'login' ? '/login' : '/register', { replace: true });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register' && !isPasswordPolicyMet) {
      setError('Please satisfy all password requirements before creating your account.');
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your confirmation password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(fullName, email, password, accountType);
      }
      navigate('/account');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'login'
            ? 'Invalid email or password'
            : 'Unable to create account'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <div className="bg-white border border-industrial-border rounded-2xl overflow-hidden shadow-lg grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Industrial Blueprint & Telemetry Showcase */}
        <div className="lg:col-span-5 relative bg-industrial-slate text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[11px] font-bold uppercase tracking-widest text-amber-400">
              <span>RubberNeu Portal</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {mode === 'login'
                ? 'Welcome back to Everything About Rubber.'
                : 'Join the Global Elastomer Engineering Hub.'}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Access peer-relevant compounding briefs, save technical handbooks to your wishlist,
              complete server-verified Rs. orders, and submit direct supplier &amp; lab RFQs.
            </p>

            {/* Platform Highlights */}
            <div className="space-y-3 pt-2">
              {[
                {
                  icon: BookOpen,
                  title: 'Specialized Bookstore (LKR)',
                  desc: 'Transactional Rs. checkout with live stock & wishlist sync.',
                },
                {
                  icon: FlaskConical,
                  title: '40+ Verified Directory Listings',
                  desc: 'Raw materials, Banbury mixers, rheometers & ISO 17025 labs.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Zero-Trust Session Security',
                  desc: 'Argon2id password hashing with HttpOnly SameSite=Lax cookies.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/60 border border-slate-700/80"
                >
                  <item.icon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-white">{item.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>BS ISO • ASTM • MIL • EN 45545</span>
            <span className="text-amber-400 font-semibold">RubberNeu v1.0</span>
          </div>
        </div>

        {/* Right Panel: Interactive Sign In / Sign Up Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Segmented Mode Switcher */}
          <div className="inline-flex p-1 rounded-lg bg-industrial-surface border border-industrial-border w-full sm:w-auto self-start">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 sm:flex-initial px-5 py-2 text-xs font-bold rounded-md transition-colors ${
                mode === 'login'
                  ? 'bg-industrial-slate text-white shadow-xs'
                  : 'text-slate-600 hover:text-industrial-slate'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 sm:flex-initial px-5 py-2 text-xs font-bold rounded-md transition-colors ${
                mode === 'register'
                  ? 'bg-industrial-amber text-white shadow-xs'
                  : 'text-slate-600 hover:text-industrial-slate'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mt-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-industrial-slate">
              {mode === 'login' ? 'Sign in to your account' : 'Create your RubberNeu account'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'login'
                ? 'Enter your credentials to access your wishlist, cart, and order history.'
                : 'Register as a Customer to manage orders, wishlists, and technical inquiries.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Account Type
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('customer')}
                    className={`p-2.5 text-left rounded-lg border text-xs transition-colors ${
                      accountType === 'customer'
                        ? 'bg-industrial-slate text-white border-industrial-slate'
                        : 'bg-industrial-surface text-slate-700 border-industrial-border hover:border-industrial-steel'
                    }`}
                  >
                    <div className="font-bold">Customer / Buyer</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        accountType === 'customer' ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      Book store, wishlist &amp; orders
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('writer')}
                    className={`p-2.5 text-left rounded-lg border text-xs transition-colors ${
                      accountType === 'writer'
                        ? 'bg-industrial-amber text-white border-industrial-amber'
                        : 'bg-industrial-surface text-slate-700 border-industrial-border hover:border-industrial-amber'
                    }`}
                  >
                    <div className="font-bold">News Writer</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        accountType === 'writer' ? 'text-amber-100' : 'text-slate-500'
                      }`}
                    >
                      Write &amp; upload news (Admin approval)
                    </div>
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={150}
                    placeholder="e.g. Ruwan Silva"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-sm bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                Work or Personal Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  placeholder="engineer@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 text-sm bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={mode === 'register' ? 'Create a strong password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-9 pr-10 text-sm bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-2.5 p-0.5 text-slate-400 hover:text-industrial-slate"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Live Password Policy Checklist for Sign Up */}
              {mode === 'register' && (
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {passwordChecks.map((check) => (
                    <div
                      key={check.label}
                      className={`flex items-center gap-1.5 text-[11px] font-medium ${
                        check.ok ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                          check.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span>{check.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full h-10 pl-9 pr-3 text-sm bg-industrial-surface border rounded-lg focus:bg-white focus:outline-none focus:ring-2 ${
                      confirmPassword.length > 0 && !passwordsMatch
                        ? 'border-red-300 focus:ring-red-500'
                        : 'border-industrial-border focus:ring-industrial-steel'
                    }`}
                  />
                </div>
                {confirmPassword.length > 0 && (
                  <p
                    className={`mt-1.5 text-[11px] font-medium ${
                      passwordsMatch ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-bold text-white rounded-lg shadow-xs transition-colors disabled:opacity-60 ${
                mode === 'login'
                  ? 'bg-industrial-slate hover:bg-industrial-charcoal'
                  : 'bg-industrial-amber hover:bg-amber-700'
              }`}
            >
              <span>
                {submitting
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Seeded Demo Quick-Fill for Sign In */}
          {mode === 'login' && (
            <div className="mt-6 pt-5 border-t border-industrial-border">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Seeded Demo Accounts (Quick Fill)
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.label}
                    type="button"
                    onClick={() => {
                      setEmail(demo.email);
                      setPassword(demo.pass);
                    }}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-industrial-surface border border-industrial-border text-industrial-slate hover:border-industrial-steel hover:text-industrial-steel transition-colors"
                  >
                    Fill {demo.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-industrial-steel shrink-0" />
            <span>Protected by Argon2id password hashing &amp; HttpOnly session cookies.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
