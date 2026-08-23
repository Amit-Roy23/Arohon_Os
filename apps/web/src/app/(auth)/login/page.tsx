'use client';

import React, { useState } from 'react';
import { useAuth } from '../../../providers/AuthProvider';
import { apiClient } from '../../../lib/api-client';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Shield, Sparkles, ArrowRight, Lock, Mail } from 'lucide-react';
import { AuthResponseDto } from '@arohon/shared';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('boss@arohon.com');
  const [password, setPassword] = useState('Arohon2026!');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Security Gate: Instant test switcher is strictly disabled in production environments
  const showTestSwitcher =
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_ENABLE_TEST_LOGINS !== 'false';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiClient<AuthResponseDto>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      login(data.accessToken, data.refreshToken, data.user as any);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickSwitch = (testEmail: string) => {
    setEmail(testEmail);
    setPassword('Arohon2026!');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-black text-xl shadow-xl shadow-blue-500/25 mb-2">
            A
          </div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
            Sign in to ArohonOS
          </h1>
          <p className="text-xs text-gray-400">
            Unified Operations Engine for Multi-Department Digital Agency
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="p-6 border-gray-800/90 bg-gray-900/80 backdrop-blur-xl shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@arohon.com"
                  className="w-full bg-gray-950/80 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-xs text-gray-200 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-300">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-gray-950/80 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-xs text-gray-200 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
              <span>Enter Workspace</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>

          {/* Quick RBAC Switcher: Strictly gated for Development / Staging only */}
          {showTestSwitcher && (
            <div className="mt-6 pt-4 border-t border-gray-800/80">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  <span>Dev Test Switcher (RBAC)</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  DEV ONLY
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => quickSwitch('boss@arohon.com')}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800/80 border border-gray-800 text-[11px] text-gray-300 transition-colors"
                >
                  <span className="font-semibold text-blue-400 block">👑 Boss (Owner)</span>
                  <span className="text-[10px] text-gray-400">Global Full Visibility</span>
                </button>

                <button
                  type="button"
                  onClick={() => quickSwitch('web.manager@arohon.com')}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800/80 border border-gray-800 text-[11px] text-gray-300 transition-colors"
                >
                  <span className="font-semibold text-purple-400 block">👨‍💼 Web Manager</span>
                  <span className="text-[10px] text-gray-400">Scoped to Web Dev</span>
                </button>

                <button
                  type="button"
                  onClick={() => quickSwitch('web.dev@arohon.com')}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800/80 border border-gray-800 text-[11px] text-gray-300 transition-colors"
                >
                  <span className="font-semibold text-emerald-400 block">👨‍💻 Web Dev</span>
                  <span className="text-[10px] text-gray-400">Employee Task List</span>
                </button>

                <button
                  type="button"
                  onClick={() => quickSwitch('mkt.manager@arohon.com')}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800/80 border border-gray-800 text-[11px] text-gray-300 transition-colors"
                >
                  <span className="font-semibold text-amber-400 block">👨‍💼 Mkt Manager</span>
                  <span className="text-[10px] text-gray-400">Scoped to Marketing</span>
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
