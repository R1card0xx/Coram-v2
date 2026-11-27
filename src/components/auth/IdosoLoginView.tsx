import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, AlertCircle, QrCode } from 'lucide-react';
import { storageService } from '../../services/storage';
import { AuthSession } from '../../types';
import { IdosoQrScannerModal } from './IdosoQrScannerModal';

interface IdosoLoginViewProps {
  onBack: () => void;
  onSuccess: (session: AuthSession) => void;
  isValidatingQr?: boolean;
  qrError?: string | null;
  onClearQrError?: () => void;
}

export const IdosoLoginView: React.FC<IdosoLoginViewProps> = ({
  onBack,
  onSuccess,
  isValidatingQr = false,
  qrError = null,
  onClearQrError,
}) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (qrError) {
      setError(qrError);
    }
  }, [qrError]);

  const handleDigitChange = (index: number, value: string) => {
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, '');
    const newDigits = [...digits];

    if (cleaned.length > 0) {
      newDigits[index] = cleaned[cleaned.length - 1];
      setDigits(newDigits);
      setError(null);
      onClearQrError?.();
      // Move to next input if available
      if (index < 5 && inputRefs.current[index + 1]) {
        inputRefs.current[index + 1]?.focus();
      }
    } else {
      newDigits[index] = '';
      setDigits(newDigits);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasteData) {
      const newDigits = [...digits];
      for (let i = 0; i < pasteData.length; i++) {
        newDigits[i] = pasteData[i];
      }
      setDigits(newDigits);
      setError(null);
      onClearQrError?.();
      if (pasteData.length === 6) {
        inputRefs.current[5]?.focus();
      } else {
        inputRefs.current[pasteData.length]?.focus();
      }
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    const result = storageService.loginIdosoByCode(code);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    onClearQrError?.();
    onSuccess(result.session);
  };

  const handleOpenScanner = () => {
    setError(null);
    onClearQrError?.();
    setIsScannerOpen(true);
  };

  const handleScannerSuccess = (session: AuthSession) => {
    setIsScannerOpen(false);
    setError(null);
    onClearQrError?.();
    onSuccess(session);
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
          Vamos começar?
        </h1>
        <p className="mt-2.5 text-base text-gray-700 leading-relaxed font-normal">
          Peça ao seu cuidador ou responsável o código de acesso ou o QR Code para entrar no CORAM.
        </p>

        {isValidatingQr && (
          <div
            role="status"
            className="mt-6 flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#EAF3F0] border border-[#175246]/30 text-sm font-bold text-[#175246]"
          >
            <QrCode className="h-5 w-5 shrink-0 animate-pulse" />
            <span>Validando acesso por QR Code...</span>
          </div>
        )}

        {/* Code Input Form */}
        <form onSubmit={handleContinue} className="mt-8 sm:mt-10" autoComplete="off">
          <label className="block text-sm font-semibold text-[#185346] mb-3">
            Código de acesso
          </label>

          <div className="grid grid-cols-6 gap-2 sm:gap-3">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={1}
                disabled={isValidatingQr}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                aria-label={`Dígito ${idx + 1} do código de acesso`}
                className="h-14 sm:h-16 w-full text-center text-2xl font-bold text-[#112A24] bg-white rounded-xl border-2 border-gray-300 focus:border-[#175246] focus:outline-none focus:ring-2 focus:ring-[#175246]/20 transition-all shadow-xs disabled:opacity-60"
              />
            ))}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8 sm:mt-10">
            <button
              type="submit"
              disabled={isValidatingQr}
              className="w-full py-4 rounded-full bg-[#175246] text-white font-bold text-lg hover:bg-[#124238] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-60"
            >
              Continuar
            </button>
          </div>
        </form>

        {/* Secondary QR Code Access Alternative */}
        <div className="mt-5">
          <div className="flex items-center gap-3 my-4" aria-hidden="true">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">ou</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <button
            type="button"
            disabled={isValidatingQr}
            onClick={handleOpenScanner}
            className="w-full py-4 px-5 rounded-full border-2 border-[#175246] bg-[#EAF3F0]/60 text-[#175246] font-extrabold text-base sm:text-lg hover:bg-[#EAF3F0] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <QrCode className="h-5 w-5 shrink-0" />
            <span>ENTRAR COM QR CODE</span>
          </button>
        </div>
      </div>

      {isScannerOpen && (
        <IdosoQrScannerModal
          onSuccess={handleScannerSuccess}
          onClose={() => setIsScannerOpen(false)}
        />
      )}
    </div>
  );
};

