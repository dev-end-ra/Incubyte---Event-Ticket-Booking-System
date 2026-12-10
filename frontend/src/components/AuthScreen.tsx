import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AuthResponse } from '../types/api';
import { api } from '../api/client';
import { inputClass, primaryBtnClass } from './ui/styles';

interface AuthScreenProps {
  onAuthenticated: (auth: AuthResponse) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password });
      onAuthenticated(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <div className="min-h-screen text-stone-900 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-6 lg:gap-10 items-stretch animate-fade-up">
        <div className="hidden md:flex relative rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm min-h-[540px]">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/assets/auth-lobby.jpg"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src="/assets/lobby-ambient.mp4" type="video/mp4" />
          </video>

          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/35 via-transparent to-stone-50/20" />

          <div className="relative z-10 mt-auto p-6 w-full">
            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.jpg"
                  alt="StagePass logo"
                  className="w-7 h-7 rounded-md border border-stone-200 object-cover"
                />
                <span className="font-bold text-stone-900">StagePass</span>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">
                Curated concerts, summits, sports finals, and theatre premieres — book verified seats in seconds.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex md:hidden items-center justify-center gap-3 mb-6">
            <img
              src="/logo.jpg"
              alt="StagePass logo"
              className="w-10 h-10 rounded-lg border border-stone-200 object-cover"
            />
            <span className="text-2xl font-bold tracking-tight text-stone-900">
              StagePass
            </span>
          </div>

          <div className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-xl font-semibold text-stone-900">
                {mode === 'login' ? 'Sign in to your account' : 'Create an account'}
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                {mode === 'login'
                  ? 'Browse upcoming events and manage your ticket bookings.'
                  : 'Register to book tickets for upcoming events.'}
              </p>
            </div>

            <div className="grid grid-cols-2 rounded-xl bg-stone-200/60 p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-1.5 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`py-1.5 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-red-50/90 border border-red-200 px-3.5 py-2.5 text-sm text-red-700 animate-fade-in"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="animate-fade-in">
                  <label
                    htmlFor="auth-name"
                    className="block text-sm font-medium text-stone-700 mb-1"
                  >
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-stone-700 mb-1"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-stone-700 mb-1"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`${primaryBtnClass} w-full py-2.5`}
              >
                <span>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In to StagePass'
                      : 'Create Account'}
                </span>
                {!loading && (
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-stone-200/80">
              <p className="text-xs font-medium text-stone-500 mb-2.5">
                Demo credentials
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('demo@eventhub.com', 'Demo@123')}
                  className="px-3 py-2 rounded-xl bg-white/80 hover:bg-white hover:-translate-y-0.5 hover:shadow-xs active:scale-[0.98] border border-stone-200 text-xs text-left transition-all duration-150 cursor-pointer"
                >
                  <div className="font-medium text-stone-900">Attendee Demo</div>
                  <div className="text-stone-500 truncate">demo@eventhub.com</div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@eventhub.com', 'Admin@123')}
                  className="px-3 py-2 rounded-xl bg-white/80 hover:bg-white hover:-translate-y-0.5 hover:shadow-xs active:scale-[0.98] border border-stone-200 text-xs text-left transition-all duration-150 cursor-pointer"
                >
                  <div className="font-medium text-stone-900">Admin Demo</div>
                  <div className="text-stone-500 truncate">admin@eventhub.com</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
