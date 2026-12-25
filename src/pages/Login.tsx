import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, KeyRound, User } from 'lucide-react';
import { login, register } from '../lib/api';
import { startGoogleLogin } from '../lib/googleLogin';
import logo from '../assets/sapa-icon.svg';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(username, email, password);
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.error ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#1d70ec] to-[#104ca3] px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl bg-white px-6 py-10 shadow-[0px_12px_12px_rgba(0,0,0,0.1)]">
        <div className="flex flex-col items-center gap-3 text-center">
          <img src={logo} alt="Sapa" className="h-12 w-12" />
          <h1 className="text-[28px] font-extrabold text-slate-900">Sapa</h1>
          <p className="text-sm font-medium text-slate-600">Bring your world together.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {mode === 'register' && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Username</span>
              <div className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-brand">
                <User size={18} className="shrink-0 text-slate-400" />
                <input
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                  placeholder="yourname"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  minLength={3}
                  maxLength={50}
                  required
                />
              </div>
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">Email</span>
            <div className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-brand">
              <Mail size={18} className="shrink-0 text-slate-400" />
              <input
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">Password</span>
            <div className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-brand">
              <KeyRound size={18} className="shrink-0 text-slate-400" />
              <input
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="shrink-0 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-lg bg-brand text-[15px] font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50"
          >
            {loading ? '…' : mode === 'login' ? 'Log In' : 'Create account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400">or continue with</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={() => startGoogleLogin().catch(() => setError('Could not start Google login'))}
          className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <button
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="mt-6 w-full text-center text-[13px] font-medium text-brand hover:underline"
        >
          {mode === 'login' ? 'No account? Create one' : 'Have an account? Log in'}
        </button>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.01-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.26 6.62l4.01 3.1C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  );
}
