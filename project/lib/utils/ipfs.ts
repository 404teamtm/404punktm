const DEFAULT_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

/** Public gateways to fall back through if the primary one is slow/down. */
export const FALLBACK_GATEWAYS = [
  'https://gateway.pinata.cloud/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
];

export function getIpfsGateway(): string {
  const gw = process.env.NEXT_PUBLIC_IPFS_GATEWAY || DEFAULT_GATEWAY;
  return gw.endsWith('/') ? gw : `${gw}/`;
}

/**
 * Converts an `ipfs://<cid>/<path>` URI (or a bare CID) into a fetchable
 * HTTP(S) URL. Leaves http(s) and data URIs untouched. Returns an empty
 * string for empty/undefined input so callers can safely check truthiness.
 */
export function ipfsToHttp(uri?: string | null, gateway: string = getIpfsGateway()): string {
  if (!uri) return '';
  const trimmed = uri.trim();

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  if (trimmed.startsWith('ipfs://')) {
    const path = trimmed.replace('ipfs://ipfs/', '').replace('ipfs://', '');
    return `${gateway}${path}`;
  }

  // Bare CID (v0 "Qm..." or v1 "bafy.../bafk...")
  if (/^(Qm[1-9A-HJ-NP-Za-km-z]{44}|bafy[a-z0-9]+|bafk[a-z0-9]+)/.test(trimmed)) {
    return `${gateway}${trimmed}`;
  }

  return trimmed;
}

/**
 * Builds a per-token metadata URI from a collection base URI, e.g.
 * `ipfs://<cid>/` + `12` -> `ipfs://<cid>/12` (or `ipfs://<cid>/12.json` if extension is provided)
 * Pass extension='' to skip adding file extension.
 */
export function buildTokenUri(baseUri: string, tokenId: string | number, extension = ''): string {
  const base = baseUri.endsWith('/') ? baseUri : `${baseUri}/`;
  return `${base}${tokenId}${extension}`;
}

/**
 * Tries a list of gateways in order until one responds successfully.
 * Used as a resilience layer for metadata/image fetches since public
 * IPFS gateways are frequently rate-limited or briefly unavailable.
 */
export async function fetchWithGatewayFallback(pathOrCid: string, isIpfs: boolean): Promise<Response> {
  if (!isIpfs) {
    return fetch(pathOrCid);
  }
  let lastError: unknown = null;
  for (const gw of FALLBACK_GATEWAYS) {
    try {
      const url = ipfsToHttp(pathOrCid, gw);
      const res = await fetch(url);
      if (res.ok) return res;
      lastError = new Error(`Gateway ${gw} responded with ${res.status}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('All IPFS gateways failed');
}
