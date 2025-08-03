import React, { useState } from 'react';
import axios from 'axios';

const ImageSummariser = () => {
  const [image, setImage] = useState(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSummarise = async () => {
    if (!image) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('image', image);

    try {
      const res = await axios.post('http://localhost:5000/summarise-image', formData);
      setSummary(res.data.summary);
    } catch (err) {
      setSummary('Error summarising image');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center space-y-4">
      <input type="file" accept="image/*" onChange={handleImageChange} className="block mx-auto" />
      <button onClick={handleSummarise} className="bg-blue-500 text-white px-4 py-2 rounded">
        {loading ? 'Summarising...' : 'Summarise Image'}
      </button>
      {summary && <p className="mt-4 bg-gray-100 p-4 rounded">{summary}</p>}
    </div>
  );
};

export default ImageSummariser;
