import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../utils/supabase/supabase';

const temErroNaUrl = () => {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  return Boolean(hash.get('error') || query.get('error'));
};

export const ResetPassword = () => {
  const [erroUrl] = useState(temErroNaUrl);
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [verificando, setVerificando] = useState(!erroUrl);
  const [linkValido, setLinkValido] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(
    erroUrl ? 'Este link é inválido ou já expirou. Solicite uma nova redefinição de senha.' : ''
  );
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    if (erroUrl) return;

    let ativo = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!ativo) return;
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setLinkValido(true);
        setVerificando(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return;
      if (data.session) {
        setLinkValido(true);
        setVerificando(false);
      }
    });

    // Dá tempo para o cliente trocar o token/código da URL antes de acusar erro
    const timer = window.setTimeout(() => {
      if (ativo) setVerificando(false);
    }, 2000);

    return () => {
      ativo = false;
      window.clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [erroUrl]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro('');

    if (novaSenha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setSalvando(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: novaSenha });
      if (error) {
        setErro('Não foi possível atualizar a senha. Solicite um novo link e tente novamente.');
        console.error('[redefinir-senha]', error);
        return;
      }

      // Encerra a sessão temporária de recuperação para forçar novo login limpo
      await supabase.auth.signOut();
      setSucesso(true);
    } finally {
      setSalvando(false);
    }
  };

  if (verificando) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 text-sm text-gray-600">
        Validando link de recuperação...
      </div>
    );
  }

  if (sucesso) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold text-emerald-700">Senha alterada!</h1>
          <p className="text-sm text-gray-600">
            Sua senha foi atualizada. Agora você já pode entrar no sistema com a nova senha.
          </p>
          <Link
            to="/"
            className="inline-block w-full rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Ir para o login
          </Link>
        </div>
      </div>
    );
  }

  if (!linkValido) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold text-red-600">Link inválido ou expirado</h1>
          <p className="text-sm text-gray-600">
            {erro || 'Solicite um novo link de recuperação de senha.'}
          </p>
          <Link
            to="/esqueci-senha"
            className="inline-block w-full rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Solicitar novo link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl text-fap-blue-200 font-bold">Criar nova senha</h1>

        <div>
          <label htmlFor="nova-senha" className="mb-1 block text-sm text-fap-blue-200 font-medium">
            Nova senha
          </label>
          <input
            id="nova-senha"
            type="password"
            required
            minLength={6}
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            className="w-full rounded-lg border border-fap-blue-200 px-3 py-2 text-sm text-fap-blue-200"
          />
        </div>

        <div>
          <label htmlFor="confirmar-senha" className="mb-1 block text-sm text-fap-blue-200 font-medium">
            Confirmar nova senha
          </label>
          <input
            id="confirmar-senha"
            type="password"
            required
            minLength={6}
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            className="w-full rounded-lg border border-fap-blue-200 px-3 py-2 text-sm text-fap-blue-200"
          />
        </div>

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <button
          type="submit"
          disabled={salvando}
          className="w-full rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {salvando ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>
    </div>
  );
};