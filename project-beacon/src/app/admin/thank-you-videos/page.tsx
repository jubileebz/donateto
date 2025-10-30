'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type ThankYouVideo = {
  _id: string;
  name: string; // Beneficiary name
  thankYouVideoUrl: string;
};

export default function ThankYouVideosPage() {
  const [videos, setVideos] = useState<ThankYouVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch('/api/admin/thank-you-videos/pending');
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

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await fetch(`/api/admin/thank-you-videos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      // Refresh the list
      setVideos(videos.filter(v => v._id !== id));
    } catch (err) {
      setError('Failed to update status. Please try again.');
    }
  };

  const handleGoBack = () => router.push('/admin/dashboard');

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <button onClick={handleGoBack} className="mb-4 text-sm font-medium text-indigo-600 hover:text-indigo-500">
          &larr; Back to Dashboard
        </button>
        <h1 className="text-2xl font-semibold mb-6">Review Thank You Videos</h1>
        {loading && <p>Loading videos...</p>}
        {error && <p className="text-red-500">{error}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {videos.map((video) => (
            <div key={video._id} className="bg-white rounded-lg shadow-md">
              <video controls src={video.thankYouVideoUrl} className="w-full h-48"></video>
              <div className="p-4">
                <h3 className="font-semibold">{video.name}</h3>
                <div className="flex justify-end space-x-3 mt-4">
                  <button onClick={() => handleUpdateStatus(video._id, 'rejected')} className="px-3 py-1 text-sm text-red-600 border border-red-300 rounded-md hover:bg-red-50">
                    Reject
                  </button>
                  <button onClick={() => handleUpdateStatus(video._id, 'approved')} className="px-3 py-1 text-sm text-green-600 border border-green-300 rounded-md hover:bg-green-50">
                    Approve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {videos.length === 0 && !loading && <p>No new thank you videos to review.</p>}
      </div>
    </div>
  );
}
