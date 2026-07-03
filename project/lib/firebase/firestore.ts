import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/config/firebase';
import { COLLECTIONS, User, BurnLog, Leaderboard } from './schema';

export async function getUserProfile(walletAddress: string): Promise<User | null> {
  try {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, walletAddress.toLowerCase()));
    return userDoc.exists() ? (userDoc.data() as User) : null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export async function createOrUpdateUser(walletAddress: string, data?: Partial<User>): Promise<void> {
  const userRef = doc(db, COLLECTIONS.USERS, walletAddress.toLowerCase());
  const existingUser = await getDoc(userRef);

  if (existingUser.exists()) {
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(userRef, {
      id: walletAddress.toLowerCase(),
      totalPoints: 0,
      burnCount: 0,
      rank: 0,
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * NOTE: Burn logging + point crediting is now handled server-side in
 * /app/api/burn/route.ts using the Firebase Admin SDK, after verifying the
 * burn transaction on-chain. That prevents a client from calling these
 * directly to award itself points without actually burning an NFT.
 * addBurnLog/updateUserPoints are kept here only for reference/testing.
 */
export async function addBurnLog(burnData: Omit<BurnLog, 'id' | 'burnedAt'>): Promise<string> {
  const burnRef = doc(collection(db, COLLECTIONS.BURN_LOGS));
  const burnLogData: BurnLog = {
    ...burnData,
    id: burnRef.id,
    burnedAt: new Date(),
  };

  await setDoc(burnRef, burnLogData);
  return burnRef.id;
}

export async function updateUserPoints(walletAddress: string, points: number): Promise<void> {
  const userRef = doc(db, COLLECTIONS.USERS, walletAddress.toLowerCase());
  await updateDoc(userRef, {
    totalPoints: increment(points),
    burnCount: increment(1),
    updatedAt: serverTimestamp(),
  });
}

export async function getUserBurnLogs(walletAddress: string, topN: number = 20): Promise<BurnLog[]> {
  try {
    const q = query(
      collection(db, COLLECTIONS.BURN_LOGS),
      where('walletAddress', '==', walletAddress.toLowerCase()),
      orderBy('burnedAt', 'desc'),
      limit(topN)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data() as BurnLog);
  } catch (error) {
    console.error('Error fetching burn logs:', error);
    return [];
  }
}

export async function getLeaderboard(topN: number = 100): Promise<Leaderboard[]> {
  try {
    const q = query(
      collection(db, COLLECTIONS.LEADERBOARD),
      orderBy('totalPoints', 'desc'),
      limit(topN)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data() as Leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
}

export async function getUserRank(walletAddress: string): Promise<number> {
  try {
    const q = query(
      collection(db, COLLECTIONS.LEADERBOARD),
      where('totalPoints', '>', await getUserProfile(walletAddress).then((u) => u?.totalPoints || 0))
    );
    const snapshot = await getDocs(q);
    return snapshot.size + 1;
  } catch (error) {
    console.error('Error fetching user rank:', error);
    return 0;
  }
}

export async function updateLeaderboard(walletAddress: string): Promise<void> {
  const user = await getUserProfile(walletAddress);
  if (!user) return;

  const leaderboardRef = doc(db, COLLECTIONS.LEADERBOARD, walletAddress.toLowerCase());
  await setDoc(
    leaderboardRef,
    {
      id: walletAddress.toLowerCase(),
      walletAddress: walletAddress.toLowerCase(),
      totalPoints: user.totalPoints,
      burnCount: user.burnCount,
      rank: await getUserRank(walletAddress),
      lastUpdated: serverTimestamp(),
    },
    { merge: true }
  );
}
