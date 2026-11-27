import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Camera,
  CameraOff,
  QrCode,
  RefreshCw,
  X,
} from 'lucide-react';
import { storageService } from '../../services/storage';
import { AuthSession } from '../../types';
import {
  CameraErrorKind,
  classifyCameraError,
  extractQrTokenFromScannedPayload,
  getCameraErrorMessage,
} from '../../utils/qr';

interface IdosoQrScannerModalProps {
  onSuccess: (session: AuthSession) => void;
  onClose: () => void;
}

type ScannerState =
  | { status: 'requesting' }
  | { status: 'scanning' }
  | { status: 'validating' }
  | {
      status: 'error';
      title: string;
      message: string;
      canRetry: boolean;
      errorKind: CameraErrorKind | 'unrecognized' | 'invalid-qr';
    };

function isCameraApiSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const hostname = window.location.hostname;
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
  if (!window.isSecureContext && !isLocalHost) {
    return false;
  }
  return Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
}

export const IdosoQrScannerModal: React.FC<IdosoQrScannerModalProps> = ({
  onSuccess,
  onClose,
}) => {
  const [scannerState, setScannerState] = useState<ScannerState>({ status: 'requesting' });
  const [attemptId, setAttemptId] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const processingRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);
  const onSuccessRef = useRef(onSuccess);
  const onCloseRef = useRef(onClose);

  onSuccessRef.current = onSuccess;
  onCloseRef.current = onClose;

  const stopCameraAndLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors during cleanup
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    stopCameraAndLoop();
    onCloseRef.current();
  }, [stopCameraAndLoop]);

  const handleDecodedPayload = useCallback(
    async (rawPayload: string) => {
      if (processingRef.current) return;
      processingRef.current = true;
      stopCameraAndLoop();

      const expectedOrigin =
        typeof window !== 'undefined' && window.location.origin ? window.location.origin : undefined;
      const parsed = extractQrTokenFromScannedPayload(rawPayload, expectedOrigin);

      if (!parsed.ok && parsed.reason === 'unrecognized') {
        if (!mountedRef.current) return;
        setScannerState({
          status: 'error',
          title: 'QR Code não reconhecido',
          message:
            'Este QR Code não foi reconhecido como um acesso do CORAM. Peça o QR Code oficial ao seu responsável ou use o código de 6 dígitos.',
          canRetry: true,
          errorKind: 'unrecognized',
        });
        return;
      }

      if (mountedRef.current) {
        setScannerState({ status: 'validating' });
      }

      const candidateToken = parsed.ok ? parsed.token : parsed.candidate || '';
      const result = await storageService.loginIdosoByQrToken(candidateToken);

      if (!mountedRef.current) return;

      if (result.ok) {
        onSuccessRef.current(result.session);
        return;
      }

      setScannerState({
        status: 'error',
        title: 'QR Code inválido ou expirado',
        message: result.error,
        canRetry: true,
        errorKind: 'invalid-qr',
      });
    },
    [stopCameraAndLoop]
  );

  // Close safely with Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCameraAndLoop();
    };
  }, [stopCameraAndLoop]);

  useEffect(() => {
    let cancelled = false;
    processingRef.current = false;
    stopCameraAndLoop();

    if (!isCameraApiSupported()) {
      setScannerState({
        status: 'error',
        title: 'Leitura por câmera indisponível',
        message: getCameraErrorMessage('unsupported'),
        canRetry: false,
        errorKind: 'unsupported',
      });
      return;
    }

    setScannerState({ status: 'requesting' });

    const startCamera = async () => {
      let stream: MediaStream;
      try {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false,
          });
        } catch (primaryErr) {
          const primaryKind = classifyCameraError(primaryErr);
          const primaryName =
            primaryErr && typeof primaryErr === 'object' && 'name' in primaryErr
              ? String((primaryErr as { name?: unknown }).name)
              : '';
          if (primaryKind === 'permission-denied' || primaryName === 'SecurityError') {
            throw primaryErr;
          }
          // Fallback to any available video input (e.g. desktop webcam, front camera, or older WebView constraints)
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }
      } catch (err) {
        if (cancelled || !mountedRef.current) return;
        const kind = classifyCameraError(err);
        const titleByKind: Record<CameraErrorKind, string> = {
          'permission-denied': 'Permissão da câmera negada',
          'camera-unavailable': 'Câmera indisponível',
          unsupported: 'Navegador sem suporte à câmera',
          unknown: 'Não foi possível abrir a câmera',
        };
        setScannerState({
          status: 'error',
          title: titleByKind[kind],
          message: getCameraErrorMessage(kind),
          canRetry: kind !== 'unsupported',
          errorKind: kind,
        });
        return;
      }

      if (cancelled || !mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        stopCameraAndLoop();
        return;
      }

      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        // Some browsers resolve play() automatically once metadata loads
      }

      if (cancelled || !mountedRef.current) {
        stopCameraAndLoop();
        return;
      }

      setScannerState({ status: 'scanning' });

      let lastDecodeAt = 0;
      const scanFrame = (timestamp: number) => {
        if (cancelled || !mountedRef.current || processingRef.current) {
          return;
        }

        const currentVideo = videoRef.current;
        const canvas = canvasRef.current;

        if (
          currentVideo &&
          canvas &&
          currentVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
          currentVideo.videoWidth > 0 &&
          currentVideo.videoHeight > 0 &&
          timestamp - lastDecodeAt >= 150
        ) {
          lastDecodeAt = timestamp;
          const maxDim = 640;
          const scale = Math.min(
            1,
            maxDim / Math.max(currentVideo.videoWidth, currentVideo.videoHeight)
          );
          const targetW = Math.max(1, Math.round(currentVideo.videoWidth * scale));
          const targetH = Math.max(1, Math.round(currentVideo.videoHeight * scale));

          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(currentVideo, 0, 0, targetW, targetH);
            const imageData = ctx.getImageData(0, 0, targetW, targetH);
            const decoded = jsQR(imageData.data, targetW, targetH, {
              inversionAttempts: 'attemptBoth',
            });
            if (decoded && decoded.data) {
              void handleDecodedPayload(decoded.data);
              return;
            }
          }
        }

        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    };

    void startCamera();

    return () => {
      cancelled = true;
      stopCameraAndLoop();
    };
  }, [attemptId, handleDecodedPayload, stopCameraAndLoop]);

  const handleRetry = () => {
    setAttemptId((prev) => prev + 1);
  };

  const showVideoSurface =
    scannerState.status === 'requesting' || scannerState.status === 'scanning';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idoso-qr-scanner-title"
      className="fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center bg-black/60 p-3 sm:p-4"
    >
      <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <h2
              id="idoso-qr-scanner-title"
              className="text-xl font-black text-[#112A24] flex items-center gap-2"
            >
              <QrCode className="h-5 w-5 text-[#175246] shrink-0" />
              <span>Entrar com QR Code</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Aponte a câmera para o QR Code gerado pelo seu responsável.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar leitor de QR Code"
            className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Camera Viewport (kept mounted while requesting/scanning so ref attaches cleanly) */}
        <div
          className={
            showVideoSurface
              ? 'relative w-full aspect-square max-h-72 mx-auto rounded-2xl overflow-hidden bg-[#112A24] border-2 border-[#175246]'
              : 'hidden'
          }
        >
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            aria-label="Visualização da câmera para leitura de QR Code"
            className="h-full w-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

          {/* Viewfinder Frame Overlay */}
          {scannerState.status === 'scanning' && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
              aria-hidden="true"
            >
              <div className="relative h-48 w-48 max-h-full max-w-full rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(17,42,36,0.35)]">
                <span className="absolute -top-1 -left-1 h-6 w-6 border-t-4 border-l-4 border-[#EAF3F0] rounded-tl-xl" />
                <span className="absolute -top-1 -right-1 h-6 w-6 border-t-4 border-r-4 border-[#EAF3F0] rounded-tr-xl" />
                <span className="absolute -bottom-1 -left-1 h-6 w-6 border-b-4 border-l-4 border-[#EAF3F0] rounded-bl-xl" />
                <span className="absolute -bottom-1 -right-1 h-6 w-6 border-b-4 border-r-4 border-[#EAF3F0] rounded-br-xl" />
              </div>
            </div>
          )}

          {/* Requesting Permission Overlay */}
          {scannerState.status === 'requesting' && (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#112A24]/90 text-white p-5 text-center"
            >
              <Camera className="h-10 w-10 text-[#EAF3F0] animate-pulse" />
              <p className="text-base font-bold">Abrindo a câmera...</p>
              <p className="text-xs text-emerald-100 leading-relaxed">
                Se o navegador perguntar, toque em Permitir para ler o QR Code.
              </p>
            </div>
          )}
        </div>

        {/* Scanning Guidance */}
        {scannerState.status === 'scanning' && (
          <div
            role="status"
            className="rounded-2xl bg-[#EAF3F0] border border-[#175246]/25 px-4 py-3 text-center"
          >
            <p className="text-sm font-bold text-[#175246]">
              Mantenha o QR Code dentro do quadrado
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              A leitura acontece automaticamente, sem precisar tirar foto.
            </p>
          </div>
        )}

        {/* Validating State */}
        {scannerState.status === 'validating' && (
          <div
            role="status"
            className="rounded-2xl bg-[#EAF3F0] border border-[#175246]/30 p-6 flex flex-col items-center text-center gap-3"
          >
            <QrCode className="h-10 w-10 text-[#175246] animate-pulse" />
            <p className="text-base font-extrabold text-[#112A24]">
              Validando QR Code...
            </p>
            <p className="text-sm text-gray-600">
              Aguarde um instante enquanto confirmamos o seu acesso com segurança.
            </p>
          </div>
        )}

        {/* Error State */}
        {scannerState.status === 'error' && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 border-2 border-red-200 p-5 space-y-3 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
              {scannerState.errorKind === 'permission-denied' ||
              scannerState.errorKind === 'camera-unavailable' ||
              scannerState.errorKind === 'unsupported' ? (
                <CameraOff className="h-6 w-6" />
              ) : (
                <AlertCircle className="h-6 w-6" />
              )}
            </div>
            <h3 className="text-lg font-black text-red-900">
              {scannerState.title}
            </h3>
            <p className="text-sm text-red-800 leading-relaxed">
              {scannerState.message}
            </p>
          </div>
        )}

        {/* Large Accessible Actions */}
        <div className="space-y-2.5 pt-1">
          {scannerState.status === 'error' && scannerState.canRetry && (
            <button
              type="button"
              onClick={handleRetry}
              className="w-full py-3.5 px-4 rounded-full bg-[#175246] text-white font-bold text-base hover:bg-[#124238] active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Tentar novamente</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="w-full py-3.5 px-4 rounded-full border-2 border-[#175246] bg-white text-[#175246] font-bold text-base hover:bg-[#EAF3F0] active:scale-[0.98] transition-all cursor-pointer"
          >
            {scannerState.status === 'error'
              ? 'Voltar ao código de 6 dígitos'
              : 'Cancelar e usar código de 6 dígitos'}
          </button>
        </div>
      </div>
    </div>
  );
};
