import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Copy,
  Info,
  QrCode,
  RefreshCw,
  ShieldOff,
  X,
} from 'lucide-react';
import { GeneratedQrTokenResult, Patient, QrTokenStatus } from '../../types';
import { formatDateTimeBR } from '../../utils/qr';

interface PatientQrModalProps {
  patient: Patient;
  initialStatus: QrTokenStatus;
  onGenerateQr: (patientId: string, ttlHours: number) => Promise<GeneratedQrTokenResult | null>;
  onRevokeQr: (patientId: string) => void;
  onClose: () => void;
}

const TTL_OPTIONS = [
  { hours: 1, label: '1 hora' },
  { hours: 24, label: '24 horas' },
  { hours: 168, label: '7 dias' },
] as const;

export const PatientQrModal: React.FC<PatientQrModalProps> = ({
  patient,
  initialStatus,
  onGenerateQr,
  onRevokeQr,
  onClose,
}) => {
  const [status, setStatus] = useState<QrTokenStatus>(initialStatus);
  const [ttlHours, setTtlHours] = useState<number>(24);
  const [generated, setGenerated] = useState<GeneratedQrTokenResult | null>(null);
  const [qrImageDataUrl, setQrImageDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!generated?.qrUrl) {
      setQrImageDataUrl(null);
      return;
    }

    QRCode.toDataURL(generated.qrUrl, {
      width: 224,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#112A24',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (active) setQrImageDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setError('Não foi possível renderizar a imagem do QR Code.');
      });

    return () => {
      active = false;
    };
  }, [generated]);

  const handleGenerate = async () => {
    setError(null);
    setFeedback(null);
    setIsGenerating(true);
    try {
      const result = await onGenerateQr(patient.id, ttlHours);
      if (!result) {
        setError('Não foi possível gerar o QR Code para este paciente.');
        return;
      }
      setGenerated(result);
      setStatus({
        active: true,
        tokenId: result.record.id,
        createdAt: result.record.createdAt,
        expiresAt: result.record.expiresAt,
      });
      setFeedback('QR Code temporário gerado. Tokens anteriores foram invalidados.');
    } catch {
      setError('Erro ao gerar o QR Code. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevoke = () => {
    setError(null);
    onRevokeQr(patient.id);
    setGenerated(null);
    setQrImageDataUrl(null);
    setStatus({ active: false });
    setFeedback('QR Code revogado. O código de 6 dígitos continua funcionando normalmente.');
  };

  const handleCopyLink = () => {
    if (!generated?.qrUrl) return;
    navigator.clipboard?.writeText(generated.qrUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-qr-modal-title"
      className="coram-modal-backdrop fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center bg-black/50 p-3 sm:p-4"
    >
      <div className="coram-modal-panel my-auto w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 shadow-xl space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <h2
              id="patient-qr-modal-title"
              className="text-lg font-black text-[#112A24] flex items-center gap-2"
            >
              <QrCode className="h-5 w-5 text-[#175246]" />
              <span>Acesso por QR Code</span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Alternativa secundária para <strong>{patient.name}</strong>
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar QR Code"
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status / QR Display */}
        {generated && qrImageDataUrl ? (
          <div className="rounded-2xl border border-gray-200 bg-[#F8FAF9] p-4 flex flex-col items-center text-center space-y-3">
            <div className="p-3 bg-white rounded-2xl border border-gray-200 shadow-xs">
              <img
                src={qrImageDataUrl}
                alt={`QR Code de acesso temporário para ${patient.name}`}
                className="h-52 w-52 block"
              />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-[#175246]">
                QR Code ativo • Válido até {formatDateTimeBR(generated.record.expiresAt)}
              </p>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                O QR Code contém apenas um token temporário opaco, sem dados pessoais, informações de saúde ou o código de 6 dígitos.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full py-2.5 px-3 rounded-xl border border-[#175246] bg-white text-xs font-bold text-[#175246] hover:bg-[#EAF3F0] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Link do QR copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar link do QR Code</span>
                </>
              )}
            </button>
          </div>
        ) : status.active ? (
          <div className="rounded-2xl border border-[#175246]/25 bg-[#EAF3F0]/60 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black text-[#175246]">
              <Check className="h-4 w-4 shrink-0" />
              <span>Existe um QR Code ativo para {patient.name}</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              Válido até <strong>{formatDateTimeBR(status.expiresAt)}</strong>. Por segurança, o token não é armazenado em texto aberto; para exibir uma nova imagem, gere um novo QR Code (o anterior será invalidado automaticamente).
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-[#F8FAF9] p-4 text-center space-y-1.5">
            <p className="text-xs font-bold text-[#112A24]">
              Nenhum QR Code ativo no momento
            </p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Gere um QR Code temporário para permitir o acesso rápido à interface do idoso sem digitar os 6 dígitos manualmente.
            </p>
          </div>
        )}

        {/* Expiration Selector */}
        <div className="space-y-1.5">
          <label
            htmlFor="qr-ttl-select"
            className="block text-xs font-semibold text-[#185346]"
          >
            Validade do QR Code
          </label>
          <select
            id="qr-ttl-select"
            value={ttlHours}
            onChange={(e) => setTtlHours(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none bg-white"
          >
            {TTL_OPTIONS.map((opt) => (
              <option key={opt.hours} value={opt.hours}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {feedback && (
          <div
            role="status"
            className="flex items-center gap-2 p-3 rounded-xl bg-[#EAF3F0] border border-[#175246]/30 text-xs font-bold text-[#175246]"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Primary / Revoke Actions */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="w-full py-3 rounded-xl bg-[#175246] text-white text-xs font-black hover:bg-[#124238] active:scale-95 transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>
              {status.active ? 'Gerar novo QR Code' : 'Gerar QR Code'}
            </span>
          </button>

          {status.active && (
            <button
              type="button"
              onClick={handleRevoke}
              className="w-full py-2.5 rounded-xl border border-red-200 bg-red-50/70 text-xs font-bold text-red-700 hover:bg-red-50 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ShieldOff className="h-3.5 w-3.5" />
              <span>Revogar QR Code</span>
            </button>
          )}
        </div>

        {/* Honest local infrastructure limitation note */}
        <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 flex items-start gap-2 text-[11px] text-gray-600 leading-relaxed">
          <Info className="h-4 w-4 text-[#175246] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-[#112A24] mb-0.5">
              Código de 6 dígitos preservado • Escopo local atual
            </p>
            <p>
              O código numérico de 6 dígitos continua funcionando normalmente. Como o CORAM opera apenas com armazenamento local neste navegador (sem servidor compartilhado), o QR Code só é validado neste mesmo navegador/dispositivo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
