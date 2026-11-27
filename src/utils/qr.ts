const QR_TOKEN_PATTERN = /^[A-Za-z0-9_-]{24,128}$/;

/**
 * Validates that a candidate QR token matches the expected opaque base64url token format.
 */
export function isValidQrTokenFormat(token: string): boolean {
  if (typeof token !== 'string') return false;
  return QR_TOKEN_PATTERN.test(token.trim());
}

/**
 * Builds a clean CORAM QR access URL carrying ONLY the opaque token in the URL fragment (#qr=...).
 * Fragment parameters are not sent in HTTP requests or Referer headers, and no personal data,
 * patient ID, health info, or 6-digit access code is included.
 */
export function buildPatientQrUrl(baseUrl: string, rawToken: string): string {
  const token = rawToken.trim();
  if (!isValidQrTokenFormat(token)) {
    throw new Error('Token de QR Code inválido.');
  }

  const parsed = new URL(baseUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('URL base inválida para geração do QR Code.');
  }

  parsed.search = '';
  parsed.hash = `qr=${encodeURIComponent(token)}`;
  return parsed.toString();
}

/**
 * Extracts a QR access token from URL fragment (#qr=...) or fallback query string (?qr=...).
 */
export function extractQrTokenFromLocation(search: string, hash: string): string | null {
  if (hash) {
    const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
    const hashParams = new URLSearchParams(cleanHash);
    const fromHash = hashParams.get('qr');
    if (fromHash !== null) {
      return fromHash.trim();
    }
  }

  if (search) {
    const searchParams = new URLSearchParams(search);
    const fromSearch = searchParams.get('qr');
    if (fromSearch !== null) {
      return fromSearch.trim();
    }
  }

  return null;
}

/**
 * Returns a sanitized URL string with any qr query/hash parameter stripped.
 */
export function stripQrTokenFromUrl(href: string): string {
  try {
    const parsed = new URL(href);
    parsed.searchParams.delete('qr');

    if (parsed.hash) {
      const cleanHash = parsed.hash.startsWith('#') ? parsed.hash.slice(1) : parsed.hash;
      const hashParams = new URLSearchParams(cleanHash);
      if (hashParams.has('qr')) {
        hashParams.delete('qr');
        const remaining = hashParams.toString();
        parsed.hash = remaining ? `#${remaining}` : '';
      }
    }

    return parsed.toString();
  } catch {
    return '/';
  }
}

/**
 * Formats an ISO timestamp for Portuguese UI display (DD/MM/AAAA às HH:mm).
 */
export function formatDateTimeBR(isoTimestamp?: string): string {
  if (!isoTimestamp) return '';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} às ${hours}:${minutes}`;
}

export type ScannedQrParseResult =
  | { ok: true; token: string }
  | { ok: false; reason: 'unrecognized' | 'invalid-token'; candidate?: string };

const MAX_SCANNED_QR_PAYLOAD_LENGTH = 2048;

/**
 * Safely parses an untrusted QR Code text payload decoded by the camera scanner.
 * Accepts ONLY an HTTP(S) CORAM access URL carrying an opaque #qr=... or ?qr=... token.
 * Rejects unsafe schemes (javascript:, data:, etc.), plain patient IDs, 6-digit codes,
 * and cross-origin URLs when expectedOrigin is provided.
 */
export function extractQrTokenFromScannedPayload(
  rawPayload: string,
  expectedOrigin?: string
): ScannedQrParseResult {
  if (typeof rawPayload !== 'string') {
    return { ok: false, reason: 'unrecognized' };
  }

  const trimmed = rawPayload.trim();
  if (!trimmed || trimmed.length > MAX_SCANNED_QR_PAYLOAD_LENGTH) {
    return { ok: false, reason: 'unrecognized' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: 'unrecognized' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, reason: 'unrecognized' };
  }

  if (expectedOrigin) {
    try {
      const expected = new URL(expectedOrigin);
      if (parsed.origin !== expected.origin) {
        return { ok: false, reason: 'unrecognized' };
      }
    } catch {
      return { ok: false, reason: 'unrecognized' };
    }
  }

  const token = extractQrTokenFromLocation(parsed.search, parsed.hash);
  if (token === null) {
    return { ok: false, reason: 'unrecognized' };
  }

  if (!isValidQrTokenFormat(token)) {
    return { ok: false, reason: 'invalid-token', candidate: token };
  }

  return { ok: true, token };
}

export type CameraErrorKind =
  | 'permission-denied'
  | 'camera-unavailable'
  | 'unsupported'
  | 'unknown';

/**
 * Classifies browser getUserMedia/camera errors into clear user-facing categories.
 */
export function classifyCameraError(error: unknown): CameraErrorKind {
  const name =
    error && typeof error === 'object' && 'name' in error && typeof error.name === 'string'
      ? error.name
      : '';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'permission-denied';
  }
  if (
    name === 'NotFoundError' ||
    name === 'DevicesNotFoundError' ||
    name === 'NotReadableError' ||
    name === 'TrackStartError' ||
    name === 'OverconstrainedError' ||
    name === 'AbortError'
  ) {
    return 'camera-unavailable';
  }
  if (name === 'SecurityError' || name === 'TypeError') {
    return 'unsupported';
  }
  return 'unknown';
}

export function getCameraErrorMessage(kind: CameraErrorKind): string {
  switch (kind) {
    case 'permission-denied':
      return 'Permissão da câmera negada. Libere o acesso à câmera no navegador para escanear ou volte e digite o código de 6 dígitos.';
    case 'camera-unavailable':
      return 'Não encontramos uma câmera disponível neste dispositivo. Você pode entrar usando o código de 6 dígitos.';
    case 'unsupported':
      return 'Este navegador ou ambiente não oferece suporte à leitura de QR Code pela câmera. Use o código de 6 dígitos para entrar.';
    default:
      return 'Não foi possível abrir a câmera agora. Tente novamente ou use o código de 6 dígitos.';
  }
}

