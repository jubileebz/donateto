'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';

export default function ThankYouPage() {
  const [video, setVideo] = useState<File | null>(null);
  const [submitting, setSubmitting] =useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const params = useParams();
  const token = params.token as string;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!video) {
      setError('Please record or select a video file.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('video', video);
    formData.append('token', token);

    try {
      const res = await fetch('/api/thank-you', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Submission failed');
      }
      setSuccess('Thank you! Your video has been submitted for review.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Record a Thank You Video</h1>

        {error && <p className="text-red-500 text-center">{error}</p>}
        {success && <p className="text-green-500 text-center">{success}</p>}

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <p className="text-center text-gray-600">
              A short video of thanks will show donors the impact of their contributions and encourage more people to give.
            </p>
            <div>
              <label htmlFor="video" className="text-sm font-medium text-gray-700">Your Video</label>
              <input
                id="video"
                type="file"
                accept="video/*"
                onChange={(e) => setVideo(e.target.files ? e.target.files[0] : null)}
                className="w-full mt-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100"
                required
              />
            </div>
            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-2 font-bold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400"
              >
                {submitting ? 'Uploading...' : 'Submit Video'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
