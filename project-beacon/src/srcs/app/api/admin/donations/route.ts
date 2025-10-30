import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getDonationsCollection } from '@/models/Donation';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const donationsCollection = getDonationsCollection(db);

    const donations = await donationsCollection.find({ status: 'succeeded' }).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(donations);
  } catch (error) {
    console.error('Error fetching donations:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
