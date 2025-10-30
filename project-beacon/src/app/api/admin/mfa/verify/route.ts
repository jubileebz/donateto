import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getAdminsCollection } from '@/models/Admin';
import { authenticator } from 'otplib';
import * as jose from 'jose';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    const { tempToken, mfaCode } = await req.json();

    if (!tempToken || !mfaCode) {
      return NextResponse.json({ message: 'Temporary token and MFA code are required' }, { status: 400 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret');
    let payload;
    try {
      const { payload: verifiedPayload } = await jose.jwtVerify(tempToken, secret);
      payload = verifiedPayload;
    } catch (err) {
      return NextResponse.json({ message: 'Invalid or expired temporary token' }, { status: 401 });
    }

    if (!payload.adminId || !payload.mfaRequired) {
      return NextResponse.json({ message: 'Invalid temporary token payload' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();
    const adminsCollection = getAdminsCollection(db);

    const admin = await adminsCollection.findOne({ _id: new ObjectId(payload.adminId as string) });
    if (!admin) {
      return NextResponse.json({ message: 'Admin not found' }, { status: 404 });
    }

    const isMfaCodeValid = authenticator.check(mfaCode, admin.mfaSecret);
    if (!isMfaCodeValid) {
      return NextResponse.json({ message: 'Invalid MFA code' }, { status: 401 });
    }

    // Generate a long-lived JWT for the session
    const sessionToken = await new jose.SignJWT({ adminId: admin._id.toString() })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('8h')
      .sign(secret);

    const response = NextResponse.json({ message: 'Login successful' });
    response.cookies.set('session', sessionToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'strict' });

    return response;
  } catch (error) {
    console.error('Error during MFA verification:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
