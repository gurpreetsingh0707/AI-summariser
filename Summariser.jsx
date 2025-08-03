import React, { useState } from 'react';

const Summariser = () => {
;
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');

  const handleSummarise = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    fetch(`${backendUrl}/summarise`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text: inputText })
    })
      .then(res => res.json())
      .then(data => {
        if (data.summary) {
          setSummary(data.summary);
        } else {
          alert(data.error || "Unexpected error");
        }
      })
      .catch(err => {
        console.error(err);
        alert("Failed to connect to backend");
      });
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Text Summariser</h1>
      <textarea
        rows="6"
        cols="60"
        placeholder="Enter text here"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <br />
      <button onClick={handleSummarise}>Summarise</button>
      {summary && (
        <>
          <h2>Summary:</h2>
          <p>{summary}</p>
        </>
      )}
    </div>
  );
};

export default Summariser;
