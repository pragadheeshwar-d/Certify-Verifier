export type CertificateType =
  | 'ROUND_1_QUIZ'
  | 'GENERAL_PARTICIPATION'
  | 'Round 1 Quiz'
  | 'General Participation'
  | string;

export interface VerifiedCertificate {
  participantName: string;
  teamName?: string | null;
  teamCode?: string | null;
  certificateNumber: string;
  credentialId: string;
  verifyUrl: string;
  certificateType?: CertificateType;
  eventName?: string;
  eventTagline?: string;
  eventDate?: string;
  eventVenue?: string;
  issuer?: string;
  issuedAt?: string;
  status?: 'VALID' | 'ACTIVE' | 'REVOKED' | string;
  revoked?: boolean;
  revokedAt?: string;
  revokedReason?: string;
  previewUrl?: string;
}

export type VerifyResult =
  | { status: 'valid'; certificate: VerifiedCertificate }
  | {
      status: 'revoked';
      code: string;
      certificate?: Partial<VerifiedCertificate>;
      reason?: string;
      revokedAt?: string;
    }
  | { status: 'not_found'; code: string }
  | { status: 'invalid_format'; code: string; message: string };

/**
 * Extracts a credential code from route params or any supported query parameter format:
 * - /verify/:code
 * - /verify?=CODE
 * - /verify?code=CODE
 * - /verify?credentialId=CODE
 * - /verify?id=CODE
 */
export function extractQueryCode(search: string, paramCode?: string): string {
  if (paramCode && paramCode.trim()) {
    return paramCode.trim();
  }
  if (!search) return '';

  const params = new URLSearchParams(search);
  const direct =
    params.get('') ||
    params.get('code') ||
    params.get('credentialId') ||
    params.get('id');

  if (direct && direct.trim()) {
    return direct.trim();
  }

  if (search.startsWith('?=')) {
    try {
      return decodeURIComponent(search.slice(2)).trim();
    } catch {
      return search.slice(2).trim();
    }
  }

  return '';
}

/**
 * Validates that a credential ID or certificate number has a plausible alphanumeric-hyphen format
 * before querying the registry. Accepts CTQ26-XXXXXXXXXX, CTQ2026-XXXXXX, and standard IDs.
 */
export function isValidCredentialFormat(rawCode: string): boolean {
  const normalized = rawCode.trim().toUpperCase();
  if (normalized.length < 5 || normalized.length > 64) {
    return false;
  }
  return /^[A-Z0-9-]+$/.test(normalized);
}

/**
 * Formats certificate type to a clean human-readable label supporting both
 * Round 1 Quiz and General Participation certificate types.
 */
export function formatCertificateType(certificate: Partial<VerifiedCertificate>): string {
  const raw = certificate.certificateType?.trim();
  if (raw) {
    const upper = raw.toUpperCase();
    if (upper === 'FINAL_ROUND_FIRST_PLACE') {
      return '1st Place · Final Round';
    }
    if (upper === 'FINAL_ROUND_SECOND_PLACE') {
      return '2nd Place · Final Round';
    }
    if (upper === 'FINAL_ROUND_THIRD_PLACE') {
      return '3rd Place · Final Round';
    }
    if (upper === 'FINAL_ROUND_PARTICIPATION') {
      return 'Final Round Participation';
    }
    if (upper === 'ROUND_1_QUIZ' || upper === 'ROUND 1 QUIZ' || upper === 'QUIZ') {
      return 'Round 1 Quiz Certificate';
    }
    if (
      upper === 'GENERAL_PARTICIPATION' ||
      upper === 'GENERAL PARTICIPATION' ||
      upper === 'PARTICIPATION'
    ) {
      return 'General Participation Certificate';
    }
    return raw;
  }
  return 'General Participation Certificate';
}

export function formatIssueDate(issuedAt?: string): string {
  if (!issuedAt) return 'December 21, 2026';
  const parsed = new Date(issuedAt);
  if (Number.isNaN(parsed.getTime())) {
    return issuedAt;
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function isRecordRevoked(record: Partial<VerifiedCertificate> | null | undefined, apiData?: Record<string, unknown>): boolean {
  if (apiData?.revoked === true) return true;
  if (typeof apiData?.status === 'string' && apiData.status.toUpperCase() === 'REVOKED') return true;
  if (record?.revoked === true) return true;
  if (typeof record?.status === 'string' && record.status.toUpperCase() === 'REVOKED') return true;
  return false;
}

/**
 * Verifies a certificate code against the live backend API first, then falls back
 * to the static public verification registry for standalone Vercel deployments.
 * Never returns a valid status unless authenticity is explicitly confirmed.
 */
export async function verifyCertificateCode(rawCode: string): Promise<VerifyResult> {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized || !isValidCredentialFormat(normalized)) {
    return {
      status: 'invalid_format',
      code: rawCode.trim(),
      message:
        'Credential IDs and Certificate Numbers must be 5–64 characters using only letters, numbers, and hyphens (e.g., CTQ26-XXXXXXXXXX or CTQ2026-XXXXXX).',
    };
  }

  // 1. Try live backend API first (uses VITE_API_BASE_URL for Render or relative /api via Vercel rewrite)
  const apiBase =
    (typeof import.meta !== 'undefined' &&
      (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL?.replace(/\/+$/, '')) ||
    '';

  try {
    const res = await fetch(`${apiBase}/api/certificates/verify?code=${encodeURIComponent(normalized)}`);
    if (res.ok) {
      const data = await res.json();
      const cert = data?.certificate as VerifiedCertificate | undefined;

      if (isRecordRevoked(cert, data)) {
        return {
          status: 'revoked',
          code: normalized,
          certificate: cert,
          reason: typeof data?.reason === 'string' ? data.reason : cert?.revokedReason,
          revokedAt: typeof data?.revokedAt === 'string' ? data.revokedAt : cert?.revokedAt,
        };
      }

      if (data?.verified === true && cert) {
        return { status: 'valid', certificate: cert };
      }
    } else if (res.status === 400) {
      const data = await res.json().catch(() => null);
      return {
        status: 'invalid_format',
        code: normalized,
        message:
          (typeof data?.error === 'string' && data.error) ||
          'Please provide a valid Credential ID or Certificate Number.',
      };
    } else if (res.status === 404) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && data.verified === false) {
          return { status: 'not_found', code: normalized };
        }
      }
      // Non-JSON 404 (e.g. no backend mounted at /api): fall through to static registry
    } else if (res.status === 410) {
      const data = await res.json().catch(() => null);
      return {
        status: 'revoked',
        code: normalized,
        certificate: data?.certificate,
        reason: typeof data?.reason === 'string' ? data.reason : undefined,
        revokedAt: typeof data?.revokedAt === 'string' ? data.revokedAt : undefined,
      };
    }
    // 5xx or unexpected status: fall through to static registry
  } catch {
    // Network error: fall through to static registry
  }

  // 2. Fallback to static verification registry (for standalone Vercel deployments)
  const fallbackRes = await fetch('/certificates-verify.json');
  if (!fallbackRes.ok) {
    throw new Error('The verification service is temporarily unavailable. Please try again shortly.');
  }

  const list = (await fallbackRes.json()) as VerifiedCertificate[];
  const match = list.find(
    (item) =>
      item.credentialId.toUpperCase() === normalized ||
      item.certificateNumber.toUpperCase() === normalized
  );

  if (!match) {
    return { status: 'not_found', code: normalized };
  }

  if (isRecordRevoked(match)) {
    return {
      status: 'revoked',
      code: normalized,
      certificate: match,
      reason: match.revokedReason,
      revokedAt: match.revokedAt,
    };
  }

  return { status: 'valid', certificate: match };
}
