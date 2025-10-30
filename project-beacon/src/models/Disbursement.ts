import { Collection, Db, ObjectId } from 'mongodb';

export interface Disbursement {
  _id: ObjectId;
  adminId: ObjectId;
  beneficiaryIds: ObjectId[];
  totalAmount: number;
  westernUnionBatchId: string;
  status: 'processing' | 'completed' | 'failed';
  createdAt: Date;
}

export const getDisbursementsCollection = (db: Db): Collection<Disbursement> => {
  return db.collection<Disbursement>('disbursements');
};
