'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

type BeneficiaryVideo = {
  _id: string;
  name: string;
  videoUrl: string;
};

// A simple modal component
const DonationModal = ({ onDonate, onClose, loading }) => {
  const [amount, setAmount] = useState(25);
  const [email, setEmail] = useState('');

  const handleDonateClick = () => {
    // Convert amount to cents
    onDonate(amount * 100, email);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-sm">
        <h2 className="text-xl font-bold mb-4">Make a Donation</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Email (for receipt)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 mt-1 border rounded-md"
            placeholder="donor@example.com"
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700">Amount (USD)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full px-3 py-2 mt-1 border rounded-md"
            min="5"
          />
        </div>
        <div className="flex justify-end space-x-4">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 rounded-md">Cancel</button>
          <button onClick={handleDonateClick} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-md disabled:bg-green-400">
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </button>
        </div>
      </div>
    </div>
  );
};


export default function HomePage() {
  const [videos, setVideos] = useState<BeneficiaryVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [donationLoading, setDonationLoading] = useState(false);

  const searchParams = useSearchParams();
  const donationStatus = searchParams.get('donation');

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch('/api/videos');
        if (!res.ok) throw new Error('Failed to fetch videos');
        const data = await res.json();
        setVideos(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  const handleDonate = async (amount: number, donorEmail: string) => {
    setDonationLoading(true);
    try {
      const res = await fetch('/api/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, donorEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create donation session');
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setDonationLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {showDonationModal && <DonationModal onDonate={handleDonate} onClose={() => setShowDonationModal(false)} loading={donationLoading} />}

      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800">Project Beacon</h1>
        <p className="text-lg text-gray-600 mt-2">A transparent pipeline for humanitarian aid in Jamaica.</p>
      </header>

      {donationStatus === 'success' && <p className="text-center text-green-600 font-semibold mb-4">Thank you for your generous donation!</p>}
      {donationStatus === 'cancelled' && <p className="text-center text-yellow-600 font-semibold mb-4">Your donation was cancelled.</p>}

      {loading && <p className="text-center">Loading videos...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {videos.map((video) => (
          <div key={video._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <video controls src={video.videoUrl} className="w-full h-56 object-cover"></video>
            <div className="p-4">
              <h3 className="font-semibold text-lg">{video.name}'s Story</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-12">
        <button
          onClick={() => setShowDonationModal(true)}
          className="bg-green-600 text-white font-bold py-3 px-8 rounded-full hover:bg-green-700 transition duration-300"
        >
          Make a General Donation
        </button>
      </div>
    </div>
  );
}
