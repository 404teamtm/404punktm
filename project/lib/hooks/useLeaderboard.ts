import { useEffect, useState } from 'react';
import { db } from '@/lib/config/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { COLLECTIONS, Leaderboard } from '@/lib/firebase/schema';

export function useLeaderboard(topN: number = 100) {
  const [leaderboard, setLeaderboard] = useState<Leaderboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.LEADERBOARD),
      orderBy('totalPoints', 'desc'),
      limit(topN)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => doc.data() as Leaderboard);
        setLeaderboard(data);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching leaderboard:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [topN]);

  return { leaderboard, loading, error };
}
