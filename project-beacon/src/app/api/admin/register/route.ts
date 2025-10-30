import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getAdminsCollection } from '@/models/Admin';
import bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const adminsCollection = getAdminsCollection(db);

    const existingAdmin = await adminsCollection.findOne({ username });
    if (existingAdmin) {
      return NextResponse.json({ message: 'Admin already exists' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const mfaSecret = authenticator.generateSecret();

    const result = await adminsCollection.insertOne({
      username,
      password: hashedPassword,
      mfaSecret,
      createdAt: new Date(),
    });

    return NextResponse.json({ message: 'Admin created successfully', adminId: result.insertedId }, { status: 201 });
  } catch (error) {
    console.error('Error creating admin:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
