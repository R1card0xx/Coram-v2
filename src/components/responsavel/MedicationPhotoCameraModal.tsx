import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Check,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { CameraErrorKind, classifyCameraError } from '../../utils/qr';
import {
  captureVideoFrameToDataUrl,
  getMedicationPhotoCameraErrorMessage,
} from '../../utils/medicationPhoto';

interface MedicationPhotoCameraModalProps {
  onConfirmPhoto: (dataUrl: string) => void;
  onSelectFromGallery: () => void;
  onClose: () => void;
}

type CameraCaptureState =
  | { status: 'requesting' }
  | { status: 'streaming' }
  | { status: 'review'; capturedDataUrl: string }
  | {
      status: 'error';
      title: string;
      message: string;
      canRetry: boolean;
      errorKind: CameraErrorKind;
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
  return Boolean(
    navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

export const MedicationPhotoCameraModal: React.FC<MedicationPhotoCameraModalProps> = ({
  onConfirmPhoto,
  onSelectFromGallery,
  onClose,
}) => {
  const [captureState, setCaptureState] = useState<CameraCaptureState>({
    status: 'requesting',
  });
  const [attemptId, setAttemptId] = useState(0);
  const [captureWarning, setCaptureWarning] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef<boolean>(true);
  const onCloseRef = useRef(onClose);

  onCloseRef.current = onClose;

  const stopCameraStream = useCallback(() => {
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
    stopCameraStream();
    onCloseRef.current();
  }, [stopCameraStream]);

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
      stopCameraStream();
    };
  }, [stopCameraStream]);

  useEffect(() => {
    let cancelled = false;
    setCaptureWarning(null);
    stopCameraStream();

    if (!isCameraApiSupported()) {
      setCaptureState({
        status: 'error',
        title: 'Câmera indisponível neste navegador',
        message: getMedicationPhotoCameraErrorMessage('unsupported'),
        canRetry: false,
        errorKind: 'unsupported',
      });
      return;
    }

    setCaptureState({ status: 'requesting' });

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
          // Fallback to any available video device (e.g., desktop webcam or front camera)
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
        setCaptureState({
          status: 'error',
          title: titleByKind[kind],
          message: getMedicationPhotoCameraErrorMessage(kind),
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
        stopCameraStream();
        return;
      }

      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        // Some browsers start playback automatically once metadata loads
      }

      if (cancelled || !mountedRef.current) {
        stopCameraStream();
        return;
      }

      setCaptureState({ status: 'streaming' });
    };

    void startCamera();

    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [attemptId, stopCameraStream]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const dataUrl = captureVideoFrameToDataUrl(video, canvas);
    if (!dataUrl) {
      setCaptureWarning(
        'Aguarde a imagem da câmera estabilizar um instante e toque em Capturar foto novamente.'
      );
      return;
    }

    setCaptureWarning(null);
    stopCameraStream();
    setCaptureState({ status: 'review', capturedDataUrl: dataUrl });
  };

  const handleRetake = () => {
    setCaptureWarning(null);
    setAttemptId((prev) => prev + 1);
  };

  const handleConfirm = () => {
    if (captureState.status !== 'review') return;
    stopCameraStream();
    onConfirmPhoto(captureState.capturedDataUrl);
  };

  const handleSwitchToGallery = () => {
    stopCameraStream();
    onSelectFromGallery();
  };

  const showVideoSurface =
    captureState.status === 'requesting' || captureState.status === 'streaming';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="medication-camera-title"
      className="coram-modal-backdrop fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <div className="coram-modal-panel my-auto w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border border-gray-200 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <h2
              id="medication-camera-title"
              className="text-lg font-black text-[#112A24] flex items-center gap-2"
            >
              <Camera className="h-5 w-5 text-[#175246] shrink-0" />
              <span>
                {captureState.status === 'review'
                  ? 'Revisar foto da embalagem'
                  : 'Fotografar embalagem'}
              </span>
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {captureState.status === 'review'
                ? 'Confira se a embalagem está nítida e bem enquadrada antes de confirmar.'
                : 'Enquadre a caixa ou frasco do medicamento em um local bem iluminado.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar câmera"
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Camera Surface */}
        <div
          className={
            showVideoSurface
              ? 'relative w-full aspect-[4/3] max-h-80 mx-auto rounded-2xl overflow-hidden bg-[#112A24] border-2 border-[#175246]'
              : 'hidden'
          }
        >
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            aria-label="Visualização ao vivo da câmera para fotografar o medicamento"
            className="h-full w-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

          {/* Framing guide while live */}
          {captureState.status === 'streaming' && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center p-5"
              aria-hidden="true"
            >
              <div className="relative h-full w-full max-w-[88%] max-h-[82%] rounded-2xl border-2 border-dashed border-white/80">
                <span className="absolute -top-1 -left-1 h-5 w-5 border-t-4 border-l-4 border-[#EAF3F0] rounded-tl-lg" />
                <span className="absolute -top-1 -right-1 h-5 w-5 border-t-4 border-r-4 border-[#EAF3F0] rounded-tr-lg" />
                <span className="absolute -bottom-1 -left-1 h-5 w-5 border-b-4 border-l-4 border-[#EAF3F0] rounded-bl-lg" />
                <span className="absolute -bottom-1 -right-1 h-5 w-5 border-b-4 border-r-4 border-[#EAF3F0] rounded-br-lg" />
              </div>
            </div>
          )}

          {/* Requesting Permission Overlay */}
          {captureState.status === 'requesting' && (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#112A24]/90 text-white p-5 text-center"
            >
              <Camera className="h-10 w-10 text-[#EAF3F0] animate-pulse" />
              <p className="text-sm font-bold">Solicitando acesso à câmera...</p>
              <p className="text-xs text-emerald-100 leading-relaxed">
                Se o navegador solicitar permissão, toque em Permitir para enquadrar o medicamento.
              </p>
            </div>
          )}
        </div>

        {/* Review Captured Photo */}
        {captureState.status === 'review' && (
          <div className="space-y-2.5">
            <div className="w-full aspect-[4/3] max-h-80 mx-auto rounded-2xl overflow-hidden bg-gray-100 border-2 border-[#175246]">
              <img
                src={captureState.capturedDataUrl}
                alt="Prévia da foto capturada da embalagem"
                className="h-full w-full object-contain bg-[#112A24]/5"
              />
            </div>
            <p className="text-xs text-center text-gray-600">
              Você pode confirmar esta imagem ou tirar outra foto se preferir.
            </p>
          </div>
        )}

        {/* Capture warning */}
        {captureWarning && (
          <div
            role="alert"
            className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-800"
          >
            {captureWarning}
          </div>
        )}

        {/* Camera Error State with Gallery Fallback */}
        {captureState.status === 'error' && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 border border-red-200 p-5 space-y-3 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
              <CameraOff className="h-6 w-6" />
            </div>
            <h3 className="text-base font-black text-red-900">{captureState.title}</h3>
            <p className="text-xs text-red-800 leading-relaxed">{captureState.message}</p>
          </div>
        )}

        {/* Controls */}
        <div className="space-y-2 pt-1">
          {captureState.status === 'streaming' && (
            <>
              <button
                type="button"
                onClick={handleCapture}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#175246] text-white font-black text-sm hover:bg-[#124238] active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>Capturar foto</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 px-4 rounded-2xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 active:scale-[0.98] transition-all cursor-pointer"
              >
                Cancelar
              </button>
            </>
          )}

          {captureState.status === 'requesting' && (
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 px-4 rounded-2xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 active:scale-[0.98] transition-all cursor-pointer"
            >
              Cancelar
            </button>
          )}

          {captureState.status === 'review' && (
            <>
              <button
                type="button"
                onClick={handleConfirm}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#175246] text-white font-black text-sm hover:bg-[#124238] active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Usar esta foto</span>
              </button>
              <button
                type="button"
                onClick={handleRetake}
                className="w-full py-3 px-4 rounded-2xl border border-[#175246] text-[#175246] font-bold text-sm hover:bg-[#EAF3F0] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Repetir foto</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 px-4 rounded-2xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 active:scale-[0.98] transition-all cursor-pointer"
              >
                Cancelar
              </button>
            </>
          )}

          {captureState.status === 'error' && (
            <>
              <button
                type="button"
                onClick={handleSwitchToGallery}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#175246] text-white font-black text-sm hover:bg-[#124238] active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Escolher da galeria / arquivos</span>
              </button>
              {captureState.canRetry && (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="w-full py-3 px-4 rounded-2xl border border-[#175246] text-[#175246] font-bold text-sm hover:bg-[#EAF3F0] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Tentar abrir câmera novamente</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 px-4 rounded-2xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 active:scale-[0.98] transition-all cursor-pointer"
              >
                Cancelar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
