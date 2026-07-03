import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, type Hash } from 'viem';
import { base } from 'viem/chains';
import { getAdminDb } from '@/lib/config/firebase-admin';
import { CONTRACTS, BURN_POINTS } from '@/lib/config/contracts';

const publicClient = createPublicClient({
  chain: base,
  transport: http(process.env.RPC_URL || process.env.NEXT_PUBLIC_RPC_URL),
});

const HASH_REGEX = /^0x[a-fA-F0-9]{64}$/;

export async function POST(request: NextRequest) {
  try {
    const { walletAddress, tokenId, transactionHash, collectionAddress } = await request.json();

    if (!walletAddress || tokenId === undefined || tokenId === null || !transactionHash) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (typeof transactionHash !== 'string' || !HASH_REGEX.test(transactionHash)) {
      return NextResponse.json({ error: 'Invalid transaction hash' }, { status: 400 });
    }

    const wallet = String(walletAddress).toLowerCase();
    const expectedCollection = (collectionAddress || CONTRACTS.COLLECTION_2.address).toLowerCase();

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        {
          error:
            'Server is not configured to verify burns (missing FIREBASE_ADMIN_* environment variables). See .env.example.',
        },
        { status: 503 }
      );
    }

    // Idempotency: never credit the same transaction twice, e.g. if the
    // client retries after a slow response.
    const existing = await db
      .collection('burn-logs')
      .where('transactionHash', '==', transactionHash)
      .limit(1)
      .get();

    if (!existing.empty) {
      const existingData = existing.docs[0].data();
      return NextResponse.json(
        { success: true, message: 'Burn already recorded', points: existingData.pointsEarned },
        { status: 200 }
      );
    }

    // Verify the transaction actually happened on-chain before crediting
    // any points — this is the whole point of doing this server-side.
    let receipt;
    try {
      receipt = await publicClient.getTransactionReceipt({ hash: transactionHash as Hash });
    } catch {
      return NextResponse.json(
        { error: 'Transaction not found on-chain yet. Wait for confirmation and try again.' },
        { status: 400 }
      );
    }

    if (receipt.status !== 'success') {
      return NextResponse.json({ error: 'Transaction failed on-chain' }, { status: 400 });
    }
    if (!receipt.to || receipt.to.toLowerCase() !== expectedCollection) {
      return NextResponse.json({ error: 'Transaction was not sent to the burn contract' }, { status: 400 });
    }
    if (receipt.from.toLowerCase() !== wallet) {
      return NextResponse.json({ error: 'Transaction sender does not match the connected wallet' }, { status: 400 });
    }

    const burnRef = db.collection('burn-logs').doc();
    const now = new Date();
    const burnLog = {
      id: burnRef.id,
      walletAddress: wallet,
      collectionAddress: expectedCollection,
      tokenId: String(tokenId),
      pointsEarned: BURN_POINTS,
      transactionHash,
      burnedAt: now,
      status: 'confirmed' as const,
    };

    const userRef = db.collection('users').doc(wallet);
    const leaderboardRef = db.collection('leaderboard').doc(wallet);

    await db.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      const prevPoints = userSnap.exists ? (userSnap.data()?.totalPoints as number) || 0 : 0;
      const prevBurns = userSnap.exists ? (userSnap.data()?.burnCount as number) || 0 : 0;
      const newPoints = prevPoints + BURN_POINTS;
      const newBurns = prevBurns + 1;

      tx.set(
        userRef,
        {
          id: wallet,
          totalPoints: newPoints,
          burnCount: newBurns,
          updatedAt: now,
          ...(userSnap.exists ? {} : { createdAt: now, rank: 0 }),
        },
        { merge: true }
      );

      tx.set(
        leaderboardRef,
        {
          id: wallet,
          walletAddress: wallet,
          totalPoints: newPoints,
          burnCount: newBurns,
          lastUpdated: now,
        },
        { merge: true }
      );

      tx.set(burnRef, burnLog);
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Burn recorded successfully',
        points: BURN_POINTS,
        walletAddress: wallet,
        tokenId: String(tokenId),
        transactionHash,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Burn API error:', error);
    return NextResponse.json({ error: 'Failed to process burn' }, { status: 500 });
  }
}
