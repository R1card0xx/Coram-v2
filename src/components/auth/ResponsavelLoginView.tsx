import React, { useState } from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { storageService } from '../../services/storage';
import { AuthSession } from '../../types';

interface ResponsavelLoginViewProps {
  onBack: () => void;
  onSuccess: (session: AuthSession) => void;
  onGoToRegister: () => void;
}

export const ResponsavelLoginView: React.FC<ResponsavelLoginViewProps> = ({
  onBack,
  onSuccess,
  onGoToRegister,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = email.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
    if (!trimmedEmail || !password) {
      setError('Por favor, informe e-mail e senha.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await storageService.loginResponsible(trimmedEmail, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      onSuccess(result.session);
    } catch {
      setError('Não foi possível concluir o acesso agora. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between sm:justify-center bg-white overflow-x-hidden select-none">
      {/* Decorative circles (existing elements, proportionally adapted to viewport edges) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-20 -right-20 h-64 w-64 sm:h-72 sm:w-72 sm:-top-28 sm:-right-28 md:h-96 md:w-96 md:-top-36 md:-right-36 lg:h-[440px] lg:w-[440px] lg:-top-44 lg:-right-44 xl:h-[500px] xl:w-[500px] xl:-top-52 xl:-right-52 [@media(max-height:520px)]:h-48 [@media(max-height:520px)]:w-48 [@media(max-height:520px)]:-top-20 [@media(max-height:520px)]:-right-20 rounded-full border-[10px] md:border-[12px] lg:border-[14px] border-[#185346]" />
        <div className="absolute -bottom-24 -left-24 h-56 w-56 sm:h-64 sm:w-64 sm:-bottom-28 sm:-left-28 md:h-80 md:w-80 md:-bottom-32 md:-left-32 lg:h-[380px] lg:w-[380px] lg:-bottom-40 lg:-left-40 xl:h-[440px] xl:w-[440px] xl:-bottom-48 xl:-left-48 [@media(max-height:520px)]:h-44 [@media(max-height:520px)]:w-44 [@media(max-height:520px)]:-bottom-20 [@media(max-height:520px)]:-left-20 rounded-full border-[10px] md:border-[12px] lg:border-[14px] border-[#185346]" />
      </div>

      <div className="relative z-10 w-full max-w-md sm:max-w-lg mx-auto px-6 py-6 sm:py-10 [@media(max-height:520px)]:py-4">
        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-[#112A24] text-base font-medium py-2 hover:opacity-80 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Voltar</span>
        </button>

        {/* Logo */}
        <div className="mt-6 sm:mt-8 mb-6 sm:mb-8">
          <img
            src="/assets/aistudio/App-logo_83c67dbf.svg"
            alt="Coram+"
            className="h-9 object-contain"
          />
        </div>

        {/* Title */}
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight">
          Acesso do <br />
          responsável
        </h1>
        <p className="mt-2 text-base text-gray-700 leading-relaxed font-normal">
          Acesse sua conta para continuar cuidando de quem importa.
        </p>

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-7 sm:mt-8" autoComplete="off">
          <div className="space-y-5">
            <div>
              <label
                htmlFor="responsavel-login-email"
                className="block text-sm font-semibold text-[#185346] mb-1.5"
              >
                E-mail
              </label>
              <input
                id="responsavel-login-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="seuemail@exemplo.com"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-[#175246] focus:outline-none focus:ring-2 focus:ring-[#175246]/10 text-base"
              />
            </div>

            <div>
              <label
                htmlFor="responsavel-login-password"
                className="block text-sm font-semibold text-[#185346] mb-1.5"
              >
                Senha
              </label>
              <input
                id="responsavel-login-password"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Digite sua senha"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-[#175246] focus:outline-none focus:ring-2 focus:ring-[#175246]/10 text-base"
              />
            </div>
          </div>

          {/* Reserved fixed-height slot so error messages never shift the login button or form */}
          <div
            data-testid="responsavel-login-error-slot"
            aria-live="polite"
            className="h-[84px] my-2 flex items-center"
          >
            {error && (
              <div
                role="alert"
                data-testid="responsavel-login-error"
                className="w-full flex items-center gap-2 px-3 py-2.5 bg-red-50 text-red-700 rounded-xl text-sm leading-snug border border-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              data-testid="responsavel-login-submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-full bg-[#175246] text-white font-bold text-lg hover:bg-[#124238] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Entrando...' : 'Continuar'}
            </button>
          </div>

          <div className="pt-8 text-center">
            <p className="text-sm text-gray-600">Não tem uma conta?</p>
            <button
              type="button"
              onClick={onGoToRegister}
              className="mt-1 text-base font-bold text-[#175246] hover:underline cursor-pointer"
            >
              Cadastre-se
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
