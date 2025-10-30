import { Collection, Db, ObjectId } from 'mongodb';

export interface Admin {
  _id: ObjectId;
  username: string;
  password: string;
  mfaSecret: string;
  createdAt: Date;
}

export const getAdminsCollection = (db: Db): Collection<Admin> => {
  return db.collection<Admin>('admins');
};
