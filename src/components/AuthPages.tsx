import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { authService, DEMO_ACCOUNTS } from '../services/authService';
import type { SignInCredentials, SignUpPayload } from '../types/auth';
import type { SiteConfig } from '../types/cms';
import type { Resource } from '../types/resource';
import { BrandLogo } from './BrandLogo';

interface AuthPagesProps {
  mode: 'signin' | 'signup';
  branding: SiteConfig['branding'];
  sharedProduct?: Resource | null;
  onSwitchMode: (mode: 'signin' | 'signup') => void;
  onBackHome: () => void;
  onSignIn: (credentials: SignInCredentials) => Promise<void>;
  onSignUp: (payload: SignUpPayload) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function getPasswordStrength(password: string): {
  label: string;
  pct: number;
  barClass: string;
} {
  if (!password) return { label: '', pct: 0, barClass: 'bg-slate-600' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', pct: 25, barClass: 'bg-rose-400' };
  if (score === 2) return { label: 'Fair', pct: 50, barClass: 'bg-amber-400' };
  if (score === 3) return { label: 'Good', pct: 75, barClass: 'bg-sky-400' };
  return { label: 'Strong', pct: 100, barClass: 'bg-blue-400' };
}

export function AuthPages({
  mode,
  branding,
  sharedProduct,
  onSwitchMode,
  onBackHome,
  onSignIn,
  onSignUp,
  onGoogleSignIn,
}: AuthPagesProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isSignUp = mode === 'signup';
  const strength = getPasswordStrength(password);
  const supabaseReady = authService.isSupabaseReady();

  const switchMode = (next: 'signin' | 'signup') => {
    setErrorMsg('');
    setPassword('');
    setConfirmPassword('');
    onSwitchMode(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isSignUp) {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      setIsSubmitting(true);
      try {
        await onSignUp({ username, email, password });
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to create account.',
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(true);
      try {
        await onSignIn({ email, password });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg('');
    setIsGoogleLoading(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Google Sign-In failed.',
      );
      setIsGoogleLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'user' | 'admin') => {
    const account = DEMO_ACCOUNTS[role];
    setErrorMsg('');
    setEmail(account.email);
    setPassword(account.password);
    setIsSubmitting(true);
    try {
      await onSignIn({ email: account.email, password: account.password });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Demo sign in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-craft-glass-canvas relative z-10 min-h-screen flex flex-col justify-center px-4 py-8 sm:px-6">
      <div className="animate-fade-up mx-auto w-full max-w-5xl space-y-5">
        {/* Top Brand & Back to Home */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-sky-300/50 hover:bg-blue-400/[0.12]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>

            <BrandLogo
              brandName={branding.brandName}
              brandAccent={branding.brandAccent}
              tagline={branding.tagline}
              logoUrl={branding.logoUrl}
            />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-blue-100 backdrop-blur-md">
            <Lock className="h-3.5 w-3.5 text-sky-300" />
            <span>Sign in required to access resources</span>
          </div>
        </div>

        {/* Main 95% Transparent Glass Split Card */}
        <div className="glass-panel relative overflow-hidden rounded-3xl grid lg:grid-cols-12">
          <div className="animate-aura pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="animate-aura pointer-events-none absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

          {/* Left Showcase Panel */}
          <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-white/35 bg-white/[0.02] p-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-blue-500/[0.08] px-3 py-1 text-[11px] font-semibold text-sky-200">
                  <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                  CraftCore Account Portal
                </div>

                {/* Floating CraftCore Logo Accent */}
                <div className="animate-float-slow flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-white/60 bg-white/95 shadow-[0_0_24px_rgba(129,140,248,0.35)]">
                  <img
                    src={branding.logoUrl || '/images/craftcore-logo.png'}
                    alt={`${branding.brandName} emblem`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white leading-tight">
                {isSignUp
                  ? 'Join the CraftCore Minecraft Hub'
                  : 'Welcome back to CraftCore Studio'}
              </h1>

              <p className="text-sm leading-relaxed text-blue-100/85">
                {isSignUp
                  ? 'Sign up with Google or email to browse, preview, and download verified Setups, Plugins, Maps, Configs, and Skripts.'
                  : 'Sign in with Google or your CraftCore credentials to enter the User Storefront or Admin Studio.'}
              </p>
            </div>

            <div className="space-y-4 pt-6">
              {/* Shared Product Preview OR Default Studio Showcase */}
              {sharedProduct ? (
                <div className="overflow-hidden rounded-2xl border border-sky-300/60 bg-sky-500/[0.08] shadow-[0_0_24px_rgba(56,189,248,0.2)]">
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/35">
                    <img
                      src={sharedProduct.thumbnailUrl}
                      alt={sharedProduct.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050b24]/90 via-transparent to-black/25" />
                    <span className="absolute left-3 top-3 rounded-md border border-white/40 bg-black/60 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-sky-200 backdrop-blur-md">
                      Shared Resource
                    </span>
                    <span className="absolute right-3 top-3 rounded-md border border-amber-300/50 bg-amber-500/25 px-2 py-0.5 font-mono text-xs font-bold text-amber-200 backdrop-blur-md">
                      {sharedProduct.isPaid && sharedProduct.priceUsd
                        ? `$${sharedProduct.priceUsd.toFixed(2)}`
                        : 'Free'}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1">
                    <div className="font-display text-sm font-bold text-white">
                      {sharedProduct.title}
                    </div>
                    <p className="text-[11px] text-blue-100/80 line-clamp-2">
                      {sharedProduct.tagline}
                    </p>
                    <p className="pt-1 text-[11px] font-semibold text-sky-300">
                      Sign in or sign up to unlock &amp; buy/download this resource.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-white/35 bg-white/[0.04]">
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <img
                      src="/images/cat-setups.jpg"
                      alt="CraftCore Studio floating citadel showcase"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050b24]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px]">
                      <span className="font-display font-bold text-white">
                        AetherSkyblock &amp; Network Cores
                      </span>
                      <span className="rounded border border-white/40 bg-black/50 px-1.5 py-0.5 font-mono text-[10px] text-sky-200">
                        1.21.x
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {[
                  'One-click Google OAuth powered by Supabase Auth',
                  'Separate User Storefront & Admin Console pages',
                  'Instant downloads for .jar, .zip, .sk & .yml packages',
                ].map((bullet, idx) => (
                  <div
                    key={bullet}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="animate-stagger flex items-start gap-2.5 rounded-xl border border-white/35 bg-white/[0.04] p-3 text-xs text-blue-50 transition-colors hover:border-sky-300/35 hover:bg-blue-400/[0.08]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Form Panel */}
          <section key={mode} className="animate-fade-up relative lg:col-span-7 p-6 sm:p-10">
            {/* Mode Switcher Tabs */}
            <div className="mb-6 flex rounded-2xl border border-white/35 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                  !isSignUp
                    ? 'bg-blue-500/20 text-sky-200 border border-sky-400/40 shadow-[0_0_20px_rgba(56,189,248,0.22)]'
                    : 'text-blue-100/70 hover:text-white'
                }`}
              >
                <KeyRound className="h-4 w-4" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                  isSignUp
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/40 shadow-[0_0_20px_rgba(129,140,248,0.22)]'
                    : 'text-blue-100/70 hover:text-white'
                }`}
              >
                <UserPlus className="h-4 w-4" />
                Sign Up
              </button>
            </div>

            <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {isSignUp ? 'Create Player Account' : 'Sign In to Your Account'}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-blue-100/75">
                  {isSignUp
                    ? 'New accounts receive Player Storefront access for browsing and downloading.'
                    : 'Choose Google Login or sign in with your CraftCore email.'}
                </p>
              </div>

              <span
                className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium ${
                  supabaseReady
                    ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                    : 'border-white/35 bg-blue-500/10 text-blue-200'
                }`}
              >
                {supabaseReady ? 'Supabase Connected' : 'Supabase Ready (.env)'}
              </span>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={isGoogleLoading || isSubmitting}
              className="glass-shine flex w-full items-center justify-center gap-3 rounded-xl border border-white/35 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300/50 hover:bg-blue-400/[0.12] active:scale-[0.98] disabled:opacity-50"
            >
              <GoogleIcon />
              <span>
                {isGoogleLoading
                  ? 'Connecting to Google...'
                  : isSignUp
                    ? 'Sign up with Google'
                    : 'Continue with Google'}
              </span>
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-blue-300/20" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-blue-200/70">
                or continue with email
              </span>
              <div className="h-px flex-1 bg-blue-300/20" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label
                    htmlFor="auth-username"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/80"
                  >
                    Minecraft Handle / Username
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/70" />
                    <input
                      id="auth-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. EnderKnight99"
                      className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-blue-200/45 outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/80"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/70" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@craftcore.studio"
                    className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-blue-200/45 outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/80"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/70" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="glass-input w-full rounded-xl py-2.5 pl-10 pr-11 text-sm text-white placeholder-blue-200/45 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-blue-200/70 hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {isSignUp && password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${strength.barClass}`}
                        style={{ width: `${strength.pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-blue-100/70">
                      <span>Password strength</span>
                      <span className="font-mono text-white">{strength.label}</span>
                    </div>
                  </div>
                )}
              </div>

              {isSignUp && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/80"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/70" />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-blue-200/45 outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isGoogleLoading}
                className="glass-shine mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_0_26px_rgba(56,189,248,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Please wait...'
                  : isSignUp
                    ? 'Create CraftCore Account'
                    : 'Sign In to CraftCore'}
              </button>
            </form>

            {/* Quick Demo Credentials (Local Mode Only) */}
            {!isSignUp && !supabaseReady && (
              <div className="mt-6 rounded-2xl border border-white/35 bg-white/[0.04] p-4 space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-200/75">
                  Instant Local Demo Accounts
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('user')}
                    disabled={isSubmitting || isGoogleLoading}
                    className="flex items-center gap-2.5 rounded-xl border border-sky-400/35 bg-sky-500/[0.08] p-2.5 text-left transition-all hover:bg-sky-500/20"
                  >
                    <User className="h-4 w-4 shrink-0 text-sky-300" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-sky-200">
                        Demo Player (User)
                      </div>
                      <div className="truncate font-mono text-[10px] text-blue-100/80">
                        {DEMO_ACCOUNTS.user.email}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDemoLogin('admin')}
                    disabled={isSubmitting || isGoogleLoading}
                    className="flex items-center gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] p-2.5 text-left transition-all hover:bg-amber-500/20"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-amber-200">
                        Demo Admin Studio
                      </div>
                      <div className="truncate font-mono text-[10px] text-blue-100/80">
                        {DEMO_ACCOUNTS.admin.email}
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Switch Link */}
            <p className="mt-6 text-center text-xs text-blue-100/75">
              {isSignUp ? 'Already have a CraftCore account?' : "Don't have a CraftCore account yet?"}{' '}
              <button
                type="button"
                onClick={() => switchMode(isSignUp ? 'signin' : 'signup')}
                className="font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-4"
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
