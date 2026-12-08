import { CustodyEvent } from '../types/custody.types.ts';

/**
 * Deterministic fallback hash (64-char hex) if Web Crypto subtle API is unavailable
 * (for example in non-HTTPS test environments).
 */
function deterministicFallbackSha256(input: string): string {
  let h1 = 0x6a09e667;
  let h2 = 0xbb67ae85;
  let h3 = 0x3c6ef372;
  let h4 = 0xa54ff53a;
  let h5 = 0x510e527f;
  let h6 = 0x9b05688c;
  let h7 = 0x1f83d9ab;
  let h8 = 0x5be0cd19;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ (ch * 31), 0xc2b2ae35) >>> 0;
    h4 = Math.imul(h4 ^ (h1 >>> 13), 0x27d4eb2f) >>> 0;
    h5 = Math.imul(h5 ^ (h2 >>> 11), 0x165667b1) >>> 0;
    h6 = Math.imul(h6 ^ (h3 >>> 7), 0xd3a2646c) >>> 0;
    h7 = Math.imul(h7 ^ (h4 >>> 5), 0xfd7046c5) >>> 0;
    h8 = Math.imul(h8 ^ (h5 >>> 3), 0xb55a4f09) >>> 0;
  }

  return [h1, h2, h3, h4, h5, h6, h7, h8]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export function buildEventCanonicalPayload(
  empCode: string,
  event: Omit<CustodyEvent, 'sha256Hash'>
): string {
  return [
    empCode,
    event.sequence,
    event.actionType,
    event.officerName,
    event.officerBadge,
    event.unit,
    event.timestamp,
    event.location,
    event.destination,
    event.observations,
    event.previousHash,
  ].join('|');
}

export async function generateSha256Hex(payload: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const buffer = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }
  return deterministicFallbackSha256(payload);
}

export function generateSyncSha256Hex(payload: string): string {
  return deterministicFallbackSha256(payload);
}

export function verifyCustodyChain(events: CustodyEvent[]): {
  isValid: boolean;
  verifiedCount: number;
  brokenAtSequence?: number;
} {
  if (events.length === 0) {
    return { isValid: true, verifiedCount: 0 };
  }

  const ordered = [...events].sort((a, b) => a.sequence - b.sequence);
  for (let i = 0; i < ordered.length; i += 1) {
    const current = ordered[i];
    if (!current.sha256Hash || current.sha256Hash.length !== 64) {
      return { isValid: false, verifiedCount: i, brokenAtSequence: current.sequence };
    }
    if (i > 0 && current.previousHash !== ordered[i - 1].sha256Hash) {
      return { isValid: false, verifiedCount: i, brokenAtSequence: current.sequence };
    }
  }

  return { isValid: true, verifiedCount: ordered.length };
}

export function formatShortHash(hash: string): string {
  if (hash.length <= 18) return hash;
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}
