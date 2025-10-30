import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';
import { getDisbursementsCollection } from '@/models/Disbursement';
import { ObjectId } from 'mongodb';
import { MasspayJsSdk } from 'masspay-js-sdk';

const masspay = new MasspayJsSdk({
  AUTHORIZER_NAME_API_KEY: process.env.MASSPAY_API_KEY || '',
});

export async function POST(req: NextRequest) {
  try {
    const { beneficiaryIds, amountPerBeneficiary } = await req.json();
    const adminId = new ObjectId("635f8f8f8f8f8f8f8f8f8f8f"); // Placeholder Admin ID

    if (!beneficiaryIds || !amountPerBeneficiary || beneficiaryIds.length === 0) {
      return NextResponse.json({ message: 'Beneficiary IDs and amount are required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const objectIdBeneficiaryIds = beneficiaryIds.map(id => new ObjectId(id));
    const beneficiaries = await beneficiariesCollection.find({
      _id: { $in: objectIdBeneficiaryIds }
    }).toArray();

    if (beneficiaries.length !== beneficiaryIds.length) {
      return NextResponse.json({ message: 'One or more beneficiaries not found' }, { status: 404 });
    }

    // In a real scenario, you'd construct a detailed payload for each beneficiary
    // This is a simplified example based on the SDK's likely structure
    const payoutRequest = {
      // Assuming a structure for the MassPay API
      // This will need to be adapted based on the actual API docs
      payments: beneficiaries.map(b => ({
        amount: amountPerBeneficiary / 100, // Assuming amount is in cents
        currency: 'JMD', // Jamaican Dollar
        recipient: {
          name: b.name,
          // The API would require specific details like phone for mobile wallet
          // or bank details. This is a simplified placeholder.
          contact: b.phone,
          // Assuming a generic token or identifier is needed
          destination_token: 'GK_ONE_WALLET',
        }
      })),
    };

    // Placeholder for the actual API call
    // const response = await masspay.PayoutService.initiatePayout(payoutRequest);
    const mockResponse = {
      batch_id: `mock_batch_${Date.now()}`,
      status: 'PROCESSING',
    };

    // Record the disbursement in our database
    const disbursementsCollection = getDisbursementsCollection(db);
    await disbursementsCollection.insertOne({
      adminId: adminId,
      beneficiaryIds: objectIdBeneficiaryIds,
      totalAmount: amountPerBeneficiary * beneficiaries.length,
      westernUnionBatchId: mockResponse.batch_id,
      status: 'processing',
      createdAt: new Date(),
    });

    return NextResponse.json({ message: 'Disbursement initiated successfully', data: mockResponse });
  } catch (error) {
    console.error('Error initiating disbursement:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
