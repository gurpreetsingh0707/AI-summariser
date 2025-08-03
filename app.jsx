import React, { useState } from "react";
import { ImageIcon, Youtube, FileText } from "lucide-react";
import Summariser from "./Summariser";
import ImageSummariser from "./ImageSummariser";
import YouTubeSummariser from "./YoutubeSummariser";
import "./app.css";

function App() {
  const [mode, setMode] = useState("text");

  const renderSummariser = () => {
    switch (mode) {
      case "youtube":
        return <YouTubeSummariser />;
      case "image":
        return <ImageSummariser />;
      default:
        return <Summariser />;
    }
  };

  return (
    <>
      {/* Wave Backgrounds */}
      <div className="wave" />
      <div className="wave second" />

      {/* Main App */}
      <div className="app">
        <h1 className="title">Summarizer</h1>

        {/* Input Area */}
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
  {renderSummariser()}
</div>
        {/* Buttons Below Input */}
        <div className="button-row">
          <button className="custom-btn image-btn" onClick={() => setMode("image")}>
            <ImageIcon className="icon" /> Image Summarizer
          </button>
          <button className="custom-btn text-btn" onClick={() => setMode("text")}>
            <FileText className="icon" /> Text Summarizer
          </button>
          <button className="custom-btn youtube-btn" onClick={() => setMode("youtube")}>
            <Youtube className="icon" /> YouTube Summarizer
          </button>
        </div>
      </div>
    </>
  );
}

export default App;