import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Building2, Check, Eye, EyeOff, FlaskConical, LockKeyhole, LoaderCircle, Mail, ShieldCheck, User } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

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

  const features = [
    { icon: BookOpen, title: 'Specialized Bookstore (LKR)', description: 'Live stock, wishlist sync & server-verified Rs. orders.' },
    { icon: FlaskConical, title: '40+ Verified Directory Listings', description: 'Raw materials, Banbury mixers, rheometers & ISO 17025 labs.' },
    { icon: ShieldCheck, title: 'Zero-Trust Session Security', description: 'Argon2id hashing with HttpOnly SameSite=Lax cookies.' },
  ];
  const inputClass = 'h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/[0.15]';

  return <section className="grid min-h-[calc(100svh-9rem)] bg-[#F8FAFC] font-sans text-[#0F172A] lg:grid-cols-[45fr_55fr]">
    <aside className="relative overflow-hidden bg-gradient-to-br from-[#0B1120] to-[#111827] px-5 py-7 text-white sm:px-8 lg:flex lg:flex-col lg:justify-between lg:px-10 lg:py-12 xl:px-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(ellipse at 12% 8%, rgba(13,148,136,.24), transparent 52%), linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,.04) 1px, transparent 1px)', backgroundSize: 'auto, 32px 32px, 32px 32px' }} />
      <div className="relative space-y-6">
        <Link to="/" className="inline-block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300">
          <img src="/assets/images/rubberneu-logo-transparent.png" alt="RubberNeu — Everything About Rubber" className="w-40 brightness-0 invert sm:w-48" />
        </Link>
        <div>
          <span className="inline-flex rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-300">Portal</span>
          <h1 className="mt-4 max-w-lg text-2xl font-bold leading-tight tracking-tight sm:text-3xl xl:text-4xl">Precision knowledge for elastomer engineering.</h1>
        </div>
        <div className="hidden space-y-3 lg:block">
          {features.map(feature => <div key={feature.title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-300/10 text-teal-300"><feature.icon className="h-5 w-5" /></span>
            <div><h2 className="text-sm font-semibold text-white">{feature.title}</h2><p className="mt-1 text-sm leading-relaxed text-slate-300">{feature.description}</p></div>
          </div>)}
        </div>
      </div>
      <div className="relative mt-8 hidden flex-wrap gap-2 border-t border-white/10 pt-6 lg:flex">
        {['BS ISO', 'ASTM', 'MIL', 'EN 45545'].map(standard => <span key={standard} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-300">{standard}</span>)}
      </div>
    </aside>
    <div className="flex items-center justify-center px-5 py-9 sm:px-8 lg:px-12 lg:py-14">
      <div className="w-full max-w-[480px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="relative grid min-h-12 grid-cols-2 rounded-xl border border-slate-200 bg-slate-200/70 p-1">
          <span aria-hidden="true" className={'absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none ' + (mode === 'register' ? 'translate-x-full' : '')} />
          {(['login', 'register'] as const).map(value => <button key={value} type="button" aria-pressed={mode === value} onClick={() => switchMode(value)}
            className={'relative z-10 min-h-11 rounded-lg px-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 ' + (mode === value ? 'text-teal-800' : 'text-slate-600 hover:text-slate-900')}>
            {value === 'login' ? 'Sign In' : 'Create Account'}
          </button>)}
        </div>
        <div className="mt-7">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{mode === 'login' ? 'Access your wishlist, cart, and order history.' : 'Set up your RubberNeu account for books, orders, and technical inquiries.'}</p>
        </div>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && <>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-slate-800">Account type</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['customer', 'writer'] as const).map(type => <button key={type} type="button" aria-pressed={accountType === type} onClick={() => setAccountType(type)}
                  className={'min-h-11 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ' + (accountType === type ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-700 hover:border-teal-600')}>
                  {type === 'customer' ? 'Customer / Buyer' : 'News Writer'}
                </button>)}
              </div>
              {accountType === 'writer' && <p className="mt-1 text-xs text-slate-600">Writer accounts require admin approval.</p>}
            </fieldset>
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-sm font-semibold text-slate-800">Full Name</label>
              <div className="relative"><User className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
                <input id="auth-name" type="text" autoComplete="name" required minLength={2} maxLength={150} placeholder="Your full name" value={fullName} onChange={e => setFullName(e.target.value)} className={inputClass} />
              </div>
            </div>
          </>}
          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-slate-800">{mode === 'login' ? 'Email' : 'Work or Personal Email'}</label>
            <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
              <input id="auth-email" type="email" autoComplete="email" required placeholder="engineer@company.com" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} />
            </div>
          </div>
          {mode === 'register' && <div>
            <label htmlFor="auth-company" className="mb-1.5 block text-sm font-semibold text-slate-800">Company <span className="font-normal text-slate-500">(optional)</span></label>
            <div className="relative"><Building2 className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
              <input id="auth-company" type="text" autoComplete="organization" maxLength={150} placeholder="Company name" className={inputClass} />
            </div>
            <p className="mt-1 text-xs text-slate-600">Company details are not saved by the current registration form.</p>
          </div>}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="auth-password" className="text-sm font-semibold text-slate-800">Password</label>
              {mode === 'login' && <Link to="/help" className="rounded text-xs font-semibold text-teal-800 underline-offset-4 hover:underline">Forgot password?</Link>}
            </div>
            <div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
              <input id="auth-password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required
                placeholder={mode === 'login' ? 'Enter your password' : 'Create a strong password'} value={password} onChange={e => setPassword(e.target.value)} className={inputClass + ' pr-14'} />
              <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {mode === 'register' && <div className="mt-3">
              <div className="flex gap-1" aria-label={'Password requirements met: ' + passwordChecks.filter(c => c.ok).length + ' of 4'}>
                {passwordChecks.map(c => <span key={c.label} className={'h-1 flex-1 rounded-full ' + (c.ok ? 'bg-teal-600' : 'bg-slate-200')} />)}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {passwordChecks.map(c => <span key={c.label} className={'flex items-center gap-1.5 text-xs ' + (c.ok ? 'text-teal-800' : 'text-slate-600')}>
                  <Check className={'h-3.5 w-3.5 ' + (c.ok ? 'text-teal-700' : 'text-slate-400')} />{c.label}
                </span>)}
              </div>
            </div>}
          </div>
          {mode === 'register' && <div>
            <label htmlFor="auth-confirm-password" className="mb-1.5 block text-sm font-semibold text-slate-800">Confirm Password</label>
            <input id="auth-confirm-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required placeholder="Re-enter your password"
              value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/[0.15]" />
            {confirmPassword && <p className={'mt-1 text-xs ' + (passwordsMatch ? 'text-teal-800' : 'text-red-700')}>{passwordsMatch ? 'Passwords match' : 'Passwords do not match'}</p>}
          </div>}
          <button type="submit" disabled={submitting} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60">
            {submitting ? <><LoaderCircle className="h-4 w-4 motion-safe:animate-spin" />{mode === 'login' ? 'Signing in…' : 'Creating account…'}</> : <>{mode === 'login' ? 'Sign In' : 'Create Account'}<ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>
        <p className="mt-7 flex items-start gap-2 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
          <LockKeyhole className="h-4 w-4 shrink-0 text-teal-700" />Protected by Argon2id &amp; HttpOnly session cookies.
        </p>
      </div>
    </div>
  </section>;
}
