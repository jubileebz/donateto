import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const pendingVideos = await beneficiariesCollection.find(
      { thankYouVideoStatus: 'pending' },
      { projection: { name: 1, thankYouVideoUrl: 1 } }
    ).toArray();

    return NextResponse.json(pendingVideos);
  } catch (error) {
    console.error('Error fetching pending thank you videos:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
