import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';
import { uploadFile } from '@/lib/gcs';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const video = formData.get('video') as File;
    const token = formData.get('token') as string;

    if (!video || !token) {
      return NextResponse.json({ message: 'Missing video or token' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const beneficiary = await beneficiariesCollection.findOne({ thankYouToken: token });
    if (!beneficiary) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const videoUrl = await uploadFile(video);

    await beneficiariesCollection.updateOne(
      { _id: beneficiary._id },
      {
        $set: {
          thankYouVideoUrl: videoUrl,
          thankYouVideoStatus: 'pending',
        },
        $unset: {
          thankYouToken: "", // Invalidate the token after use
        },
      }
    );

    return NextResponse.json({ message: 'Video uploaded successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error uploading thank you video:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
