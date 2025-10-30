import { Collection, Db, ObjectId } from 'mongodb';

export interface Donation {
  _id: ObjectId;
  donorName?: string; // Optional, for anonymous donations
  donorEmail?: string; // Optional
  amount: number;
  stripeTransactionId: string;
  status: 'succeeded' | 'pending' | 'failed';
  createdAt: Date;
}

export const getDonationsCollection = (db: Db): Collection<Donation> => {
  return db.collection<Donation>('donations');
};
