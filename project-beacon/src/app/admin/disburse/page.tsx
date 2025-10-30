'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type ActiveBeneficiary = {
  _id: string;
  name: string;
  phone: string;
  // Add other fields as needed
};

export default function DisbursementPage() {
  const [beneficiaries, setBeneficiaries] = useState<ActiveBeneficiary[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [disbursing, setDisbursing] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchBeneficiaries = async () => {
      try {
        const res = await fetch('/api/admin/beneficiaries/active');
        if (!res.ok) throw new Error('Failed to fetch beneficiaries');
        const data = await res.json();
        setBeneficiaries(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBeneficiaries();
  }, []);

  const handleSelect = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(bId => bId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === beneficiaries.length) {
      setSelected([]);
    } else {
      setSelected(beneficiaries.map(b => b._id));
    }
  };

  const handleDisburse = async () => {
    if (selected.length === 0) {
      setError('Please select at least one beneficiary to disburse funds to.');
      return;
    }
    setDisbursing(true);
    setError('');

    try {
      const res = await fetch('/api/admin/disburse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ beneficiaryIds: selected, amountPerBeneficiary: 5000 }), // Example: $50.00
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Disbursement failed');
      }
      alert('Disbursement initiated successfully!');
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setDisbursing(false);
    }
  };

  const handleGoBack = () => router.push('/admin/dashboard');

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <button onClick={handleGoBack} className="mb-4 text-sm font-medium text-indigo-600 hover:text-indigo-500">
          &larr; Back to Dashboard
        </button>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Initiate Disbursement</h1>
          <button onClick={handleDisburse} disabled={disbursing || selected.length === 0} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-400">
            {disbursing ? 'Processing...' : `Disburse to ${selected.length} Selected`}
          </button>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {/* Beneficiary list table */}
          {/* Table content similar to donations page, but with beneficiaries */}
        </div>
      </div>
    </div>
  );
}
