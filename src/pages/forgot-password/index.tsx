import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../utils/supabase/supabase';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro('');
    setMensagem('');

    const emailLimpo = email.trim().toLowerCase();
    if (!emailLimpo) {
      setErro('Informe o e-mail cadastrado.');
      return;
    }

    setEnviando(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(emailLimpo, {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });

      if (error) {
        setErro('Não foi possível enviar o e-mail agora. Tente novamente em alguns instantes.');
        console.error('[esqueci-senha]', error);
        return;
      }

      // Mensagem neutra por segurança (não revela se o e-mail existe na base)
      setMensagem(
        'Se este e-mail estiver cadastrado, enviamos um link para redefinir sua senha. Verifique também a caixa de spam.'
      );
      setEmail('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl text-fap-blue-200 font-bold">Esqueceu sua senha?</h1>
        <p className="text-sm text-gray-600">
          Digite seu e-mail cadastrado para receber o link de redefinição.
        </p>

        <div>
          <label htmlFor="email" className="mb-1 block text-sm text-fap-blue-200 font-medium">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@cresu.com.br"
            className="w-full rounded-lg border border-fap-blue-200 px-3 py-2 text-sm"
          />
        </div>

        {erro && <p className="text-sm text-red-600">{erro}</p>}
        {mensagem && <p className="text-sm text-emerald-700">{mensagem}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {enviando ? 'Enviando...' : 'Enviar link de recuperação'}
        </button>

        <div className="text-center">
          <Link to="/" className="text-sm text-blue-700 hover:underline">
            Voltar para o login
          </Link>
        </div>
      </form>
    </div>
  );
};