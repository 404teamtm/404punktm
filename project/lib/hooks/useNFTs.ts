'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAccount, usePublicClient } from 'wagmi';
import type { Abi } from 'viem';
import { ipfsToHttp, buildTokenUri, FALLBACK_GATEWAYS } from '@/lib/utils/ipfs';

export interface NFTItem {
  tokenId: string;
  name: string;
  image: string;
  description?: string;
  attributes: Record<string, string | number>;
  tokenUri: string;
}

export interface CollectionConfig {
  address: `0x${string}`;
  abi: Abi;
  baseUri?: string;
}

export type NFTMode = 'all' | 'owned';

const PAGE_SIZE = 24;
// Safety cap so an "owned" scan on a huge collection can't hang the page.
// Collections bigger than this should really use an indexer/subgraph.
const MAX_SCAN = 2000;
const MULTICALL_BATCH = 40;

// Simple in-memory cache so switching tabs/collections doesn't refetch
// metadata we already resolved this session.
const metadataCache = new Map<string, NFTItem>();

async function fetchMetadata(contractAddress: string, tokenId: bigint, tokenUri: string): Promise<NFTItem> {
  const cacheKey = `${contractAddress.toLowerCase()}-${tokenId}`;
  const cached = metadataCache.get(cacheKey);
  if (cached) return cached;

  const paddedId = tokenId.toString().padStart(3, '0');
  let json: Record<string, any> = {};

  if (tokenUri) {
    // Try primary IPFS gateway first
    try {
      const httpUri = ipfsToHttp(tokenUri);
      const res = await fetch(httpUri, { timeout: 5000 });
      if (res.ok) {
        json = await res.json();
      }
    } catch {
      // continue to fallback gateways
    }

    // If primary failed and it's an IPFS URI, try fallback gateways
    if (!json.name && tokenUri.includes('ipfs://')) {
      for (const gateway of FALLBACK_GATEWAYS) {
        try {
          const httpUri = ipfsToHttp(tokenUri, gateway);
          const res = await fetch(httpUri, { timeout: 5000 });
          if (res.ok) {
            json = await res.json();
            break;
          }
        } catch {
          continue;
        }
      }
    }
  }

  const attributes: Record<string, string | number> = {};
  if (Array.isArray(json.attributes)) {
    for (const attr of json.attributes) {
      if (attr && attr.trait_type !== undefined) {
        attributes[attr.trait_type] = attr.value;
      }
    }
  } else if (json.attributes && typeof json.attributes === 'object') {
    Object.assign(attributes, json.attributes);
  }

  const item: NFTItem = {
    tokenId: tokenId.toString(),
    name: json.name || `404 Punk #${paddedId}`,
    image: ipfsToHttp(json.image || json.image_url),
    description: json.description,
    attributes,
    tokenUri: ipfsToHttp(tokenUri),
  };

  metadataCache.set(cacheKey, item);
  return item;
}

/**
 * Loads NFTs for a collection directly from the chain + IPFS.
 *
 * mode: 'all'   -> paginate through every minted token (tokenId 1..totalSupply)
 * mode: 'owned' -> scan ownership (no tokenOfOwnerByIndex on these contracts,
 *                  so we batch-call ownerOf across the supply and keep matches
 *                  for the connected wallet) and paginate the result.
 */
export function useNFTs(collection: CollectionConfig, mode: NFTMode = 'all') {
  const { address } = useAccount();
  const publicClient = usePublicClient();

  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalSupply, setTotalSupply] = useState<bigint | null>(null);
  const [page, setPage] = useState(1);

  const cursorRef = useRef(1n);
  const ownedIdsRef = useRef<string[] | null>(null);
  const loadedKeyRef = useRef<string>('');

  useEffect(() => {
    // Reset all pagination/scan state whenever the target collection, mode,
    // or connected wallet changes.
    setNfts([]);
    setError(null);
    setPage(1);
    setTotalSupply(null);
    cursorRef.current = 1n;
    ownedIdsRef.current = null;
  }, [collection.address, mode, address]);

  useEffect(() => {
    if (!publicClient) return;
    if (mode === 'owned' && !address) return;

    const key = `${collection.address}-${mode}-${address ?? ''}-${page}`;
    if (loadedKeyRef.current === key) return;
    loadedKeyRef.current = key;

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        let supply = totalSupply;
        if (supply === null) {
          try {
            supply = (await publicClient.readContract({
              address: collection.address,
              abi: collection.abi,
              functionName: 'totalSupply',
            })) as bigint;
          } catch {
            supply = 0n;
          }
          if (cancelled) return;
          setTotalSupply(supply);
        }

        if (!supply || supply === 0n) {
          if (!cancelled) setNfts([]);
          return;
        }

        let idsToLoad: bigint[] = [];

        if (mode === 'owned') {
          if (!ownedIdsRef.current) {
            const owned: string[] = [];
            const scanLimit = supply > BigInt(MAX_SCAN) ? BigInt(MAX_SCAN) : supply;

            for (let start = 1n; start <= scanLimit; start += BigInt(MULTICALL_BATCH)) {
              if (cancelled) return;
              const end =
                start + BigInt(MULTICALL_BATCH) - 1n > scanLimit ? scanLimit : start + BigInt(MULTICALL_BATCH) - 1n;
              const batchIds: bigint[] = [];
              for (let i = start; i <= end; i++) batchIds.push(i);

              const results = await publicClient.multicall({
                contracts: batchIds.map((id) => ({
                  address: collection.address,
                  abi: collection.abi,
                  functionName: 'ownerOf',
                  args: [id],
                })),
                allowFailure: true,
              });

              results.forEach((r, idx) => {
                if (
                  r.status === 'success' &&
                  typeof r.result === 'string' &&
                  address &&
                  r.result.toLowerCase() === address.toLowerCase()
                ) {
                  owned.push(batchIds[idx].toString());
                }
              });
            }

            if (cancelled) return;
            ownedIdsRef.current = owned;
          }

          const start = (page - 1) * PAGE_SIZE;
          idsToLoad = ownedIdsRef.current.slice(start, start + PAGE_SIZE).map((id) => BigInt(id));
        } else {
          const start = cursorRef.current;
          if (start > supply) {
            if (!cancelled) setLoading(false);
            return;
          }
          const end = start + BigInt(PAGE_SIZE) - 1n > supply ? supply : start + BigInt(PAGE_SIZE) - 1n;
          for (let i = start; i <= end; i++) idsToLoad.push(i);
          cursorRef.current = end + 1n;
        }

        if (idsToLoad.length === 0) {
          if (!cancelled) setLoading(false);
          return;
        }

        const uriResults = await publicClient.multicall({
          contracts: idsToLoad.map((id) => ({
            address: collection.address,
            abi: collection.abi,
            functionName: 'tokenURI',
            args: [id],
          })),
          allowFailure: true,
        });

        const items = await Promise.all(
          idsToLoad.map((id, idx) => {
            const res = uriResults[idx];
            const onChainUri = res.status === 'success' && typeof res.result === 'string' ? res.result : '';
            const uri = onChainUri || (collection.baseUri ? buildTokenUri(collection.baseUri, id.toString()) : '');
            return fetchMetadata(collection.address, id, uri);
          })
        );

        if (!cancelled) {
          setNfts((prev) => (page === 1 ? items : [...prev, ...items]));
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load NFTs');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [collection.address, collection.abi, collection.baseUri, mode, address, page, publicClient, totalSupply]);

  const hasMore =
    mode === 'owned'
      ? ownedIdsRef.current !== null && page * PAGE_SIZE < ownedIdsRef.current.length
      : totalSupply !== null && cursorRef.current <= totalSupply;

  const loadMore = useCallback(() => {
    if (!loading) setPage((p) => p + 1);
  }, [loading]);

  return { nfts, loading, error, hasMore, loadMore, totalSupply };
}
