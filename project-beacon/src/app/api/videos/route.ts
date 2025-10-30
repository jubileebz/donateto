import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const applicationVideos = await beneficiariesCollection.find(
      { adminApprovalStatus: 'approved' },
      { projection: { name: 1, videoUrl: 1, createdAt: 1 } }
    ).toArray();

    const thankYouVideos = await beneficiariesCollection.find(
      { thankYouVideoStatus: 'approved' },
      { projection: { name: 1, thankYouVideoUrl: 1, createdAt: 1 } }
    ).toArray();

    const formattedAppVideos = applicationVideos.map(v => ({ ...v, type: 'application' }));
    const formattedThankYouVideos = thankYouVideos.map(v => ({ ...v, videoUrl: v.thankYouVideoUrl, type: 'thankYou' }));

    const allVideos = [...formattedAppVideos, ...formattedThankYouVideos]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json(allVideos);
  } catch (error) {
    console.error('Error fetching videos:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
