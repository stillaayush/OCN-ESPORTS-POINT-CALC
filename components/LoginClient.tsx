'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function LoginClient() {
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    setError('');

    try {
      setBusy(true);

      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const body = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(body.error ?? 'Unable to sign in');
      }

      const nextPath = params.get('next') || '/admin';
      window.location.href = nextPath;
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_20%_20%,rgba(188,0,0,0.12),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.08),transparent_28%),#050505] px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-red-900/60 bg-black/75 p-7 backdrop-blur-sm">
        <p className="text-center text-[11px] font-black uppercase tracking-[0.26em] text-zinc-500">OCN Secure Access</p>
        <h1 className="mt-2 text-center text-3xl font-black uppercase tracking-[0.16em] text-red-400">Admin Login</h1>
        <p className="mt-2 text-center text-sm text-zinc-400">Authorized tournament operators only.</p>

        <div className="mt-5 space-y-4">
          <label className="block text-xs font-black uppercase tracking-[0.18em] text-red-300">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-red-800 bg-black px-4 py-3 text-zinc-100 focus:border-red-500 focus:outline-none"
              placeholder="operator@ocn.gg"
            />
          </label>

          <label className="block text-xs font-black uppercase tracking-[0.18em] text-red-300">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  void handleLogin();
                }
              }}
              className="mt-2 w-full rounded-lg border border-red-800 bg-black px-4 py-3 text-zinc-100 focus:border-red-500 focus:outline-none"
              placeholder="Enter secure password"
            />
          </label>
        </div>

        {error && (
          <p className="mt-4 rounded-md border border-red-700 bg-red-950/40 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => void handleLogin()}
          disabled={busy}
          className="mt-5 w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-black transition hover:bg-red-500 disabled:opacity-60"
        >
          {busy ? 'Signing In...' : 'Access Control Room'}
        </button>
      </section>
    </main>
  );
}
