import { useEffect, useRef, useState } from 'react';
import { useAccount } from 'wagmi';
import { db } from '@/lib/config/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { COLLECTIONS, User } from '@/lib/firebase/schema';
import { createOrUpdateUser } from '@/lib/firebase/firestore';

export function useUserData() {
  const { address } = useAccount();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const seededRef = useRef<string | null>(null);

  useEffect(() => {
    if (!address) {
      setUser(null);
      return;
    }

    setLoading(true);
    setError(null);
    const userRef = doc(db, COLLECTIONS.USERS, address.toLowerCase());

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setUser(snapshot.data() as User);
        } else {
          setUser(null);
          // First time we see this wallet — seed a profile doc so the
          // leaderboard/dashboard have something to display at 0 points
          // instead of silently failing.
          if (seededRef.current !== address) {
            seededRef.current = address;
            createOrUpdateUser(address).catch((err) => console.error('Failed to seed user profile:', err));
          }
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching user:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [address]);

  return { user, loading, error };
}
