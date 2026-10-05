import { useState, useTransition } from 'react';
import type { AuthState } from '../types';
import { callApi } from '../api/client';
import { LogIn, LogOut, UserPlus, AlertCircle } from 'lucide-react';

interface AuthPanelProps {
  title: string;
  auth: AuthState | null;
  onAuthChange: (auth: AuthState | null) => void;
}

export function AuthPanel({ title, auth, onAuthChange }: AuthPanelProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      setError(null);

      const path = isRegister ? '/auth/register' : '/auth/login';
      const body: Record<string, unknown> = { email, password };
      
      if (isRegister) {
        body.name = name || email.split('@')[0];
        body.password_confirmation = password;
      }

      const { status, data, token: topToken, error: apiError } = await callApi('POST', path, { body });

      if (status === 200 || status === 201) {
        const token =
          (typeof topToken === 'string' && topToken) ||
          (data && typeof data === 'object' && 'token' in data && typeof (data as Record<string, unknown>).token === 'string'
            ? (data as Record<string, unknown>).token as string
            : null);

        if (token) {
          onAuthChange({ token, user: { id: 0, name: email.split('@')[0], email, roles: [] } });
          setEmail('');
          setPassword('');
          setName('');
        } else {
          setError('Login successful but no token received.');
        }
      } else {
        setError(apiError || 'Authentication failed');
      }
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      if (auth?.token) {
        await callApi('POST', '/auth/logout', { token: auth.token });
      }
      onAuthChange(null);
    });
  };

  if (auth) {
    return (
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center justify-between mb-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-300">{title} Session</h2>
          <p className="text-slate-100 flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Logged in as <strong className="font-mono bg-slate-900 px-2 py-0.5 rounded text-sm text-blue-300">{auth.user.email}</strong>
          </p>
        </div>
        <button
          onClick={handleLogout}
          disabled={isPending}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-950 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {isPending ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <LogOut className="w-4 h-4" />
          )}
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-100">{title} Login</h2>
        <button
          type="button"
          onClick={() => { setIsRegister(!isRegister); setError(null); }}
          className="text-sm text-blue-400 hover:text-blue-300 font-medium"
        >
          {isRegister ? 'Switch to Login' : 'Need an account?'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isRegister && (
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="John Doe"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              placeholder="user@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {isPending ? (
             <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : isRegister ? (
            <UserPlus className="w-4 h-4" />
          ) : (
            <LogIn className="w-4 h-4" />
          )}
          {isRegister ? 'Create Account' : 'Sign In'}
        </button>
      </form>
    </div>
  );
};
