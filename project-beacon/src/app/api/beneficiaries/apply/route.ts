import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';
import { uploadFile } from '@/lib/gcs';
import Twilio from 'twilio';

// This is a placeholder for a real KYC service integration
async function triggerKycVerification(idUrl: string): Promise<'pending' | 'failed'> {
  // In a real application, you would make an API call to a KYC provider
  // For this MVP, we will just assume it's pending and will be manually verified
  console.log(`Triggering KYC for ID at: ${idUrl}`);
  // Mock API call to KYC provider
  await new Promise(resolve => setTimeout(resolve, 1000));
  return 'pending';
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const trn = formData.get('trn') as string;
    const video = formData.get('video') as File;
    const govId = formData.get('govId') as File;

    if (!name || !phone || !trn || !video || !govId) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // 1. Upload files to Google Cloud Storage
    const [videoUrl, idUrl] = await Promise.all([
      uploadFile(video),
      uploadFile(govId),
    ]);

    // 2. Trigger KYC Verification (mocked for now)
    const kycStatus = await triggerKycVerification(idUrl);

    // 3. Save beneficiary application to the database
    const client = await clientPromise;
    const db = client.db();
    const beneficiariesCollection = getBeneficiariesCollection(db);

    const newBeneficiary = {
      name,
      phone,
      trn,
      videoUrl,
      idUrl,
      kycStatus,
      adminApprovalStatus: 'pending',
      createdAt: new Date(),
    };

    // Using as any to bypass the _id requirement for insertion
    const result = await beneficiariesCollection.insertOne(newBeneficiary as any);

    // 4. Send SMS confirmation via Twilio
    const twilioClient = Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    try {
      await twilioClient.messages.create({
        body: 'Project Beacon: Your application has been received and is under review. We will notify you of the outcome.',
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });
    } catch (smsError) {
      console.error("Failed to send SMS, but continuing with the response:", smsError);
      // We don't want to fail the whole request if SMS sending fails
    }

    return NextResponse.json({ message: 'Application submitted successfully', beneficiaryId: result.insertedId }, { status: 201 });
  } catch (error) {
    console.error('Error submitting application:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
