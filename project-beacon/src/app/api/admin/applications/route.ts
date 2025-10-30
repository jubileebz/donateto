import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    // For now, fetching all applications. Later, we can add pagination.
    const applications = await beneficiariesCollection.find({ adminApprovalStatus: 'pending' }).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
