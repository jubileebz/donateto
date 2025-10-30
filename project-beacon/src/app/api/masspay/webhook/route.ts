import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getBeneficiariesCollection } from '@/models/Beneficiary';
import Twilio from 'twilio';
import { ObjectId } from 'mongodb';

// This is a simplified webhook for demonstration purposes.
// A real webhook would need to be secured with signature verification.

export async function POST(req: NextRequest) {
  try {
    const event = await req.json();

    // Assuming the webhook event has a structure like this:
    // { eventType: 'PAYMENT_SUCCESS', beneficiaryId: '...', ... }

    if (event.eventType === 'PAYMENT_SUCCESS' && event.beneficiaryId) {
      const client = await clientPromise;
      const db = client.db();
      const beneficiariesCollection = getBeneficiariesCollection(db);

      const beneficiary = await beneficiariesCollection.findOne({ _id: new ObjectId(event.beneficiaryId) });

      if (beneficiary) {
        // Generate a unique token for the thank you video link
        const thankYouToken = new ObjectId().toString();

        // Store the token with the beneficiary record for later verification
        await beneficiariesCollection.updateOne(
          { _id: beneficiary._id },
          { $set: { thankYouToken: thankYouToken } }
        );

        // Send SMS to the beneficiary
        const thankYouLink = `${process.env.NEXT_PUBLIC_APP_URL}/thank-you/${thankYouToken}`;
        const twilioClient = Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

        await twilioClient.messages.create({
          body: `Project Beacon: You have received your funds! Please consider recording a short thank you video for the donors by visiting this link: ${thankYouLink}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: beneficiary.phone,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing MassPay webhook:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
