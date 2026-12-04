import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../../utils/supabase/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error, data } = await supabase.auth.signInWithPassword({ email, password });

    console.log('Login data:', data);

    setLoading(false);
    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? 'E-mail ou senha incorretos.'
          : error.message,
      );
      return;
    }
    navigate('/dashboard');
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* faixa superior */}
      <div className="h-2 bg-linear-to-r from-fap-navy-900 via-fap-blue to-fap-navy-900" />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
        {/* brilho radial ao fundo */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,64,175,0.45)_0%,transparent_60%)]" />

        <div className="relative w-full max-w-md">
          {/* marca */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-fap-yellow text-lg font-black text-fap-navy-900">
              FAP
            </div>
            <div className="text-sm leading-tight tracking-wide">
              <p>FACULDADE</p>
              <p>DO BAIXO</p>
              <p className="font-bold">PARNAÍBA</p>
            </div>
          </div>

          <div className="text-center">
            <h1 className="mt-3 text-4xl font-black tracking-tight">
              Bem-vindo de{' '}
              <span className="font-script text-5xl font-bold text-fap-yellow">volta</span>.
            </h1>
            <p className="mt-3 text-fap-text">Entre com sua conta para continuar.</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-fap-navy-900/70 p-8 shadow-2xl backdrop-blur"
          >
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-bold tracking-widest text-fap-yellow">
                E-MAIL
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@exemplo.com"
                className="w-full rounded-full border border-white/15 bg-fap-navy-950/60 px-5 py-3 text-white placeholder:text-white/40 outline-none transition focus:border-fap-yellow focus:ring-2 focus:ring-fap-yellow/30"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-bold tracking-widest text-fap-yellow">
                  SENHA
                </label>
                <a href="#" className="text-xs text-fap-text hover:text-fap-yellow">
                  Esqueci minha senha
                </a>
              </div>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-full border border-white/15 bg-fap-navy-950/60 px-5 py-3 text-white placeholder:text-white/40 outline-none transition focus:border-fap-yellow focus:ring-2 focus:ring-fap-yellow/30"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-full bg-fap-yellow py-3.5 font-semibold tracking-widest text-fap-navy-900 shadow-lg shadow-fap-yellow/25 transition hover:bg-fap-yellow-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'ENTRANDO...' : 'ENTRAR'}
            </button>

            <p className="text-center text-sm text-fap-text">
              Ainda não tem conta?{' '}
              <Link to="/register" className="font-semibold text-fap-yellow hover:underline">
                Cadastre-se
              </Link>
            </p>
          </form>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-fap-navy-900 px-4 py-5 text-center text-xs text-fap-text">
        FAP — Faculdade do Baixo Parnaíba · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
