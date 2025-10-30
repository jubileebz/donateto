import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getAdminsCollection } from '@/models/Admin';
import bcrypt from 'bcryptjs';
import * as jose from 'jose';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const adminsCollection = getAdminsCollection(db);

    const admin = await adminsCollection.findOne({ username });
    if (!admin) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Generate a temporary JWT for MFA verification
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret');
    const alg = 'HS256';

    const tempToken = await new jose.SignJWT({ adminId: admin._id.toString(), mfaRequired: true })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(secret);

    return NextResponse.json({ tempToken });
  } catch (error) {
    console.error('Error during admin login:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
