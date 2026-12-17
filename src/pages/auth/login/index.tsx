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
    navigate('/repositorio');
  }

  return (
  <div className="flex min-h-screen flex-col bg-fap-text font-sans text-fap-navy-950 antialiased">
    {/* Faixa superior de destaque */}
    <div className="h-1.5 bg-linear-to-r from-fap-blue to-fap-blue-200/50" />

    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
      {/* Brilhos radiais sutis com a paleta do tema */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-fap-blue/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-fap-yellow/20 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        {/* Marca */}
        <div className="mb-8 flex items-center justify-center gap-4">
          <div className="flex h-14 items-center justify-center">
            <img
              src="cresu.png"
              alt="Cresu"
              className="h-24 w-auto object-contain"
            />
          </div>

          <div className="h-10 w-px bg-fap-navy-900/15" aria-hidden="true" />

          <div className="flex flex-col text-left">
            
            <span className="text-base font-black leading-tight tracking-tight text-fap-blue-200">
              BANCO DE
            </span>
            <span className="text-base font-black leading-tight tracking-tight text-fap-blue-200/60">
              TALENTOS
            </span>
          </div>
        </div>

        {/* Título */}
        <div className="text-center">
          <h1 className="text-4xl font-black tracking-tight text-fap-blue-200">
            Bem-vindo de{' '}
            <span className="font-script text-5xl font-bold text-fap-blue-200/60 underline decoration-fap-text-blue/50 decoration-4 underline-offset-4">
              volta
            </span>
            .
          </h1>
          <p className="mt-2.5 text-sm font-medium text-fap-navy-900/70">
            Entre com sua conta para continuar.
          </p>
        </div>

        {/* Card de login */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-3xl border border-fap-blue-200 bg-white p-8 shadow-2xl shadow-fap-navy-950/20 ring-1 ring-inset ring-white/10 sm:p-9"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-semibold tracking-wider text-fap-blue-200 uppercase"
            >
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              className="w-full rounded-xl border border-fap-blue-200/60 bg-text px-4 py-3 text-sm text-fap-blue-200 placeholder:text-fap-blue-200/60 outline-none transition hover:border-fap-blue-200 focus:border-fap-blue-200 focus:bg-fap-blue-200/30 focus:text-fap-blue-200"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold tracking-wider text-fap-blue-200 uppercase"
              >
                Senha
              </label>
              <a
                href="/esqueci-senha"
                className="text-xs font-medium text-fap-blue-200/60 transition hover:text-fap-blue-200 hover:underline"
              >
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
              className="w-full rounded-xl border border-fap-blue-200/60 bg-text px-4 py-3 text-sm text-fap-blue-200 placeholder:text-fap-blue-200/60 outline-none transition hover:border-fap-blue-200 focus:border-fap-blue-200 focus:bg-fap-blue-200/30 focus:text-fap-blue-200"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-fap-blue-200 py-3.5 text-sm font-bold tracking-widest text-white shadow-lg shadow-fap-text/20 transition hover:bg-fap-blue-200 hover:shadow-fap-blue-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'ENTRANDO...' : 'ENTRAR'}
          </button>

          <div className="border-t border-white/10 pt-5 text-center">
            <p className="text-sm text-fap-blue-200">
              Ainda não tem conta?{' '}
              <Link
                to="/register"
                className="font-semibold text-fap-blue-200/60 transition hover:text-fap-blue-200 hover:underline"
              >
                Cadastre-se
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>

    <footer className="border-t border-fap-navy-900/10 bg-linear-to-r from-fap-blue-200 via-fap-blue to-fap-blue-200/60 px-4 py-4 text-center text-xs font-medium text-fap-text backdrop-blur-sm">
      FAP — Faculdade do Baixo Parnaíba · © {new Date().getFullYear()}
    </footer>
  </div>
);
}
