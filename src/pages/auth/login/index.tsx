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
    <div className="h-1.5 bg-linear-to-r from-fap-navy-950 via-fap-blue to-fap-yellow" />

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
              className="h-32 w-auto object-contain"
            />
          </div>

          <div className="h-10 w-px bg-fap-navy-900/15" aria-hidden="true" />

          <div className="flex flex-col text-left">
            
            <span className="text-base font-black leading-tight tracking-tight text-fap-navy-950">
              BANCO DE
            </span>
            <span className="text-base font-black leading-tight tracking-tight text-fap-yellow-dark">
              TALENTOS
            </span>
          </div>
        </div>

        {/* Título */}
        <div className="text-center">
          <h1 className="text-4xl font-black tracking-tight text-fap-navy-950">
            Bem-vindo de{' '}
            <span className="font-script text-5xl font-bold text-fap-yellow-dark underline decoration-fap-yellow/50 decoration-4 underline-offset-4">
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
          className="mt-8 space-y-5 rounded-3xl border border-fap-blue/40 bg-linear-to-b from-fap-navy-900 to-fap-navy-950 p-8 shadow-2xl shadow-fap-navy-950/20 ring-1 ring-inset ring-white/10 sm:p-9"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-semibold tracking-wider text-fap-text uppercase"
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
              className="w-full rounded-xl border border-fap-text/20 bg-fap-navy-950/70 px-4 py-3 text-sm text-white placeholder:text-fap-text/45 outline-none transition hover:border-fap-text/35 focus:border-fap-yellow focus:bg-fap-navy-950 focus:ring-4 focus:ring-fap-yellow/15"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold tracking-wider text-fap-text uppercase"
              >
                Senha
              </label>
              <a
                href="#"
                className="text-xs font-medium text-fap-yellow/90 transition hover:text-fap-yellow hover:underline"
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
              className="w-full rounded-xl border border-fap-text/20 bg-fap-navy-950/70 px-4 py-3 text-sm text-white placeholder:text-fap-text/45 outline-none transition hover:border-fap-text/35 focus:border-fap-yellow focus:bg-fap-navy-950 focus:ring-4 focus:ring-fap-yellow/15"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-fap-yellow py-3.5 text-sm font-bold tracking-widest text-fap-navy-950 shadow-lg shadow-fap-yellow/20 transition hover:bg-fap-yellow-dark hover:shadow-fap-yellow/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'ENTRANDO...' : 'ENTRAR'}
          </button>

          <div className="border-t border-white/10 pt-5 text-center">
            <p className="text-sm text-fap-text/85">
              Ainda não tem conta?{' '}
              <Link
                to="/register"
                className="font-semibold text-fap-yellow transition hover:text-fap-yellow-dark hover:underline"
              >
                Cadastre-se
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>

    <footer className="border-t border-fap-navy-900/10 bg-linear-to-r from-fap-navy-950 via-fap-blue to-fap-yellow px-4 py-4 text-center text-xs font-medium text-fap-text backdrop-blur-sm">
      FAP — Faculdade do Baixo Parnaíba · © {new Date().getFullYear()}
    </footer>
  </div>
);
}
