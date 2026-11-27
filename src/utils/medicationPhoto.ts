import { CameraErrorKind } from './qr';

export const MAX_MEDICATION_PHOTO_FILE_BYTES = 15 * 1024 * 1024; // 15 MB raw upload cap before compression
export const MAX_MEDICATION_PHOTO_DIMENSION = 800;
export const MEDICATION_PHOTO_JPEG_QUALITY = 0.78;

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif)$/i;

const SAFE_DATA_IMAGE_PATTERN =
  /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const SAFE_LOCAL_ASSET_PATTERN = /^\/assets\/[A-Za-z0-9/_\-.]+$/;
const SAFE_HTTP_URL_PATTERN = /^https?:\/\/[^\s]+$/i;

/**
 * Validates whether a medication photo URL is non-empty and uses a safe image source.
 * Rejects empty strings, unsafe schemes (javascript:, data:text/html, data:image/svg+xml), etc.
 */
export function isValidMedicationPhotoUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    SAFE_DATA_IMAGE_PATTERN.test(trimmed) ||
    SAFE_LOCAL_ASSET_PATTERN.test(trimmed) ||
    SAFE_HTTP_URL_PATTERN.test(trimmed)
  );
}

export type ImageFileValidationResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Validates file metadata (type and size) before reading/compressing an uploaded medication photo.
 */
export function validateImageFileMeta(file: {
  type?: string;
  size?: number;
  name?: string;
}): ImageFileValidationResult {
  const mime = (file.type || '').trim().toLowerCase();
  const name = (file.name || '').trim();
  const hasAllowedMime = mime ? ALLOWED_IMAGE_MIME_TYPES.has(mime) : false;
  const hasAllowedExtension = !mime && ALLOWED_IMAGE_EXTENSIONS.test(name);

  if (!hasAllowedMime && !hasAllowedExtension) {
    return {
      ok: false,
      error: 'Selecione um arquivo de imagem válido (JPG, PNG, WebP ou GIF).',
    };
  }

  if (typeof file.size === 'number' && file.size <= 0) {
    return {
      ok: false,
      error: 'O arquivo selecionado está vazio. Escolha outra imagem.',
    };
  }

  if (typeof file.size === 'number' && file.size > MAX_MEDICATION_PHOTO_FILE_BYTES) {
    return {
      ok: false,
      error: 'A imagem selecionada é muito grande. Escolha uma foto de até 15 MB.',
    };
  }

  return { ok: true };
}

/**
 * Computes aspect-ratio-preserving target dimensions capped at maxDim (never upscales).
 */
export function computeScaledDimensions(
  width: number,
  height: number,
  maxDim: number = MAX_MEDICATION_PHOTO_DIMENSION
): { width: number; height: number } {
  const safeW = Math.max(1, Math.round(width || 1));
  const safeH = Math.max(1, Math.round(height || 1));
  const largest = Math.max(safeW, safeH);
  if (largest <= maxDim) {
    return { width: safeW, height: safeH };
  }
  const scale = maxDim / largest;
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

/**
 * Returns user-friendly Portuguese camera error messages for medication photo capture,
 * always guiding the user to the gallery/files fallback.
 */
export function getMedicationPhotoCameraErrorMessage(kind: CameraErrorKind): string {
  switch (kind) {
    case 'permission-denied':
      return 'Permissão da câmera negada. Libere o acesso à câmera nas configurações do navegador ou selecione uma foto da galeria/arquivos do dispositivo.';
    case 'camera-unavailable':
      return 'Não encontramos uma câmera disponível ou ela está sendo usada por outro aplicativo. Você pode selecionar a foto pela galeria ou arquivos do dispositivo.';
    case 'unsupported':
      return 'Este navegador ou ambiente não oferece suporte à captura direta pela câmera. Selecione uma fotografia pela galeria ou arquivos do dispositivo.';
    default:
      return 'Não foi possível iniciar a câmera agora. Tente novamente ou selecione uma foto da galeria/arquivos.';
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível ler a imagem selecionada.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Não foi possível ler o arquivo de imagem. Tente novamente.'));
    };
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Arquivo de imagem corrompido ou não suportado.'));
    img.src = src;
  });
}

/**
 * Reads an image file from the device gallery/files, validates it, and downscales/compresses it
 * via canvas so it persists reliably in localStorage without hitting storage quota limits.
 */
export async function processImageFileToDataUrl(file: File): Promise<string> {
  const metaCheck = validateImageFileMeta({
    type: file.type,
    size: file.size,
    name: file.name,
  });
  if (!metaCheck.ok) {
    throw new Error(metaCheck.error);
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) {
    throw new Error('Não foi possível carregar as dimensões da imagem selecionada.');
  }

  const { width, height } = computeScaledDimensions(
    naturalW,
    naturalH,
    MAX_MEDICATION_PHOTO_DIMENSION
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return isValidMedicationPhotoUrl(rawDataUrl)
      ? rawDataUrl
      : Promise.reject(new Error('Formato de imagem inválido.'));
  }

  // Paint white background before drawing so transparent PNGs compress cleanly to JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const compressed = canvas.toDataURL('image/jpeg', MEDICATION_PHOTO_JPEG_QUALITY);
  if (!isValidMedicationPhotoUrl(compressed)) {
    throw new Error('Não foi possível processar a imagem selecionada.');
  }
  return compressed;
}

/**
 * Captures the current live frame from a real MediaStream <video> element into a JPEG Data URL.
 */
export function captureVideoFrameToDataUrl(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement
): string | null {
  if (
    !video ||
    !canvas ||
    video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
    video.videoWidth <= 0 ||
    video.videoHeight <= 0
  ) {
    return null;
  }

  const { width, height } = computeScaledDimensions(
    video.videoWidth,
    video.videoHeight,
    MAX_MEDICATION_PHOTO_DIMENSION
  );
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  return isValidMedicationPhotoUrl(dataUrl) ? dataUrl : null;
}
