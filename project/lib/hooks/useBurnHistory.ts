import { useEffect, useState } from 'react';
import { db } from '@/lib/config/firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { COLLECTIONS, BurnLog } from '@/lib/firebase/schema';

export function useBurnHistory(walletAddress?: string | null, topN: number = 20) {
  const [history, setHistory] = useState<BurnLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) {
      setHistory([]);
      return;
    }

    setLoading(true);
    setError(null);

    const q = query(
      collection(db, COLLECTIONS.BURN_LOGS),
      where('walletAddress', '==', walletAddress.toLowerCase()),
      orderBy('burnedAt', 'desc'),
      limit(topN)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setHistory(snapshot.docs.map((doc) => doc.data() as BurnLog));
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching burn history:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [walletAddress, topN]);

  return { history, loading, error };
}
