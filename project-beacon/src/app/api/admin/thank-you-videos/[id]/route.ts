import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';
import { ObjectId } from 'mongodb';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { status } = await req.json();

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const result = await beneficiariesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { thankYouVideoStatus: status } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: 'Video not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Video status updated successfully' });
  } catch (error) {
    console.error('Error updating video status:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
