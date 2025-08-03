import React, { useState } from 'react';
import axios from 'axios';

const YouTubeSummariser = () => {
  const [url, setUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSummarise = async () => {
    if (!url.trim()) return;
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/summarise-youtube', { url });
      setSummary(res.data.summary);
    } catch (err) {
      setSummary('Error summarising video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center space-y-4">
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter YouTube video URL"
        className="border p-2 w-full"
      />
      <button onClick={handleSummarise} className="bg-red-500 text-white px-4 py-2 rounded">
        {loading ? 'Summarising...' : 'Summarise Video'}
      </button>
      {summary && <p className="mt-4 bg-gray-100 p-4 rounded">{summary}</p>}
    </div>
  );
};

export default YouTubeSummariser;
