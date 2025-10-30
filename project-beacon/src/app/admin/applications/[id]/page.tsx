'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type BeneficiaryApplication = {
  _id: string;
  name: string;
  phone: string;
  trn: string;
  videoUrl: string;
  idUrl: string;
  kycStatus: string;
  adminApprovalStatus: string;
};

export default function ApplicationDetailsPage() {
  const [application, setApplication] = useState<BeneficiaryApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  useEffect(() => {
    if (!id) return;
    const fetchApplication = async () => {
      try {
        const res = await fetch(`/api/admin/applications/${id}`);
        if (!res.ok) throw new Error('Failed to fetch application');
        const data = await res.json();
        setApplication(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  const handleUpdateStatus = async (status: 'approved' | 'rejected') => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleGoBack = () => router.push('/admin/dashboard');

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <button onClick={handleGoBack} className="mb-4 text-sm font-medium text-indigo-600 hover:text-indigo-500">
        &larr; Back to Dashboard
      </button>
      <h1 className="text-2xl font-bold mb-6">Application Details</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {application && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">{application.name}</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Status: {application.adminApprovalStatus}</p>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Phone</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{application.phone}</dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">TRN</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{application.trn}</dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">KYC Status</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{application.kycStatus}</dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Application Video</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  <a href={application.videoUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">Watch Video</a>
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Government ID</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  <a href={application.idUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">View ID</a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
            <button onClick={() => handleUpdateStatus('rejected')} disabled={updating} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400">
              Reject
            </button>
            <button onClick={() => handleUpdateStatus('approved')} disabled={updating} className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400">
              Approve
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
