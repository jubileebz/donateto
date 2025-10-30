import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const activeBeneficiaries = await beneficiariesCollection.find(
      { adminApprovalStatus: 'approved' }
    ).sort({ name: 1 }).toArray();

    return NextResponse.json(activeBeneficiaries);
  } catch (error) {
    console.error('Error fetching active beneficiaries:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
