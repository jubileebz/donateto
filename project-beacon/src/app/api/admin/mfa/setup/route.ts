import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getAdminsCollection } from '@/models/Admin';
import { authenticator } from 'otplib';
import qrcode from 'qrcode';
import { ObjectId } from 'mongodb';

// This would be protected by a middleware checking for a valid session
// For now, we'll assume the adminId is passed in the request body for simplicity.
export async function POST(req: NextRequest) {
  try {
    const { adminId } = await req.json();

    if (!adminId) {
      return NextResponse.json({ message: 'Admin ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const adminsCollection = getAdminsCollection(db);

    const admin = await adminsCollection.findOne({ _id: new ObjectId(adminId) });
    if (!admin) {
      return NextResponse.json({ message: 'Admin not found' }, { status: 404 });
    }

    const otpAuthUrl = authenticator.keyuri(admin.username, 'ProjectBeacon', admin.mfaSecret);
    const qrCodeDataUrl = await qrcode.toDataURL(otpAuthUrl);

    return NextResponse.json({ qrCode: qrCodeDataUrl });
  } catch (error) {
    console.error('Error generating MFA QR code:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
