import { Collection, Db, ObjectId } from 'mongodb';

export interface Beneficiary {
  _id: ObjectId;
  name: string;
  phone: string;
  trn: string;
  videoUrl: string;
  idUrl: string;
  kycStatus: 'pending' | 'verified' | 'failed';
  adminApprovalStatus: 'pending' | 'approved' | 'rejected';
  thankYouToken?: string;
  thankYouVideoUrl?: string;
  thankYouVideoStatus?: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

export const getBeneficiariesCollection = (db: Db): Collection<Beneficiary> => {
  return db.collection<Beneficiary>('beneficiaries');
};
