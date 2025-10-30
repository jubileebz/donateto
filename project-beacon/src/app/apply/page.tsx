'use client';

import { useState } from 'react';

export default function ApplyPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [trn, setTrn] = useState('');
  const [video, setVideo] = useState<File | null>(null);
  const [govId, setGovId] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    if (!video || !govId || !name || !phone || !trn) {
      setError('All fields are required.');
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('trn', trn);
    formData.append('video', video);
    formData.append('govId', govId);

    try {
      const response = await fetch('/api/beneficiaries/apply', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Something went wrong');
      }

      setSuccess('Your application has been submitted successfully! You will receive an SMS confirmation shortly.');
      // Reset form
      setName('');
      setPhone('');
      setTrn('');
      setVideo(null);
      setGovId(null);
      // Clear file input fields
      const videoInput = document.getElementById('video') as HTMLInputElement;
      if (videoInput) videoInput.value = '';
      const idInput = document.getElementById('govId') as HTMLInputElement;
      if (idInput) idInput.value = '';

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }

    setSuccess('Your application has been submitted successfully! You will receive an SMS confirmation shortly.');
    setSubmitting(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center text-gray-800">Apply for Assistance</h1>

        {error && <p className="text-red-500 text-center">{error}</p>}
        {success && <p className="text-green-500 text-center">{success}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="text-sm font-medium text-gray-700">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">Phone Number</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label htmlFor="trn" className="text-sm font-medium text-gray-700">TRN</label>
            <input
              id="trn"
              type="text"
              value={trn}
              onChange={(e) => setTrn(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label htmlFor="video" className="text-sm font-medium text-gray-700">Record a short video explaining your needs</label>
            {/* TODO: Replace with a proper video recording component */}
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
            <label htmlFor="govId" className="text-sm font-medium text-gray-700">Upload a photo of your Government ID</label>
            <input
              id="govId"
              type="file"
              accept="image/*"
              onChange={(e) => setGovId(e.target.files ? e.target.files[0] : null)}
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
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
