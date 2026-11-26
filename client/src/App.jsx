import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Cinematic');
  const [duration, setDuration] = useState('5s');
  const [credits, setCredits] = useState(10);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Ready (Live Backend)');
  const [videoUrl, setVideoUrl] = useState('');

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('ai_video_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('ai_video_history', JSON.stringify(history));
  }, [history]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setStatusMsg('कृपया पहले वीडियो का प्रॉम्प्ट लिखें।');
      return;
    }
    if (credits <= 0) {
      setStatusMsg('क्रेडिट्स खत्म हो गए हैं!');
      return;
    }

    setLoading(true);
    setVideoUrl('');
    setStatusMsg('Fal.ai से वीडियो बन रहा है... कृपया प्रतीक्षा करें');

    try {
      const response = await fetch('http://localhost:3000/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          style,
          duration,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.videoUrl) {
        throw new Error(data.error || 'वीडियो URL नहीं मिल पाया');
      }

      setCredits((prev) => prev - 1);
      setVideoUrl(data.videoUrl);
      setStatusMsg(`वीडियो तैयार है! (${style} • ${duration})`);

      const newEntry = {
        id: Date.now(),
        prompt,
        style,
        duration,
        videoUrl: data.videoUrl,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setHistory((prev) => [newEntry, ...prev]);
    } catch (error) {
      console.error('Frontend error:', error);
      setStatusMsg(`एरर: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setHistory([]);
  };

  const handleSelectHistory = (item) => {
    setPrompt(item.prompt);
    setStyle(item.style);
    setDuration(item.duration);
    setVideoUrl(item.videoUrl || '');
    setStatusMsg(`History से लोड हुआ (${item.style} • ${item.duration})`);
  };

  const handleNewVideo = () => {
    setPrompt('');
    setVideoUrl('');
    setStatusMsg('Ready (Live Backend)');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>AI Video App</h1>
          <p className="subtitle">Cinematic AI Video Studio</p>
        </div>
        <div className="credit-badge">
          Credits: <span>{credits}</span>
        </div>
      </header>

      <main className="main-card">
        <div className="status-bar">
          Status: <strong>{statusMsg}</strong>
        </div>

        <form onSubmit={handleGenerate} className="video-form">
          <label>Video Prompt</label>
          <textarea
            rows="3"
            placeholder="उदाहरण: A lion dancing with a cub in a sunny jungle..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <div className="controls-row">
            <div className="control-group">
              <label>Style</label>
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                <option value="Cinematic">Cinematic</option>
                <option value="3D Animation">3D Animation</option>
                <option value="Realistic">Realistic</option>
                <option value="Anime">Anime</option>
              </select>
            </div>

            <div className="control-group">
              <label>Duration</label>
              <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="5s">5 Seconds</option>
                <option value="10s">10 Seconds</option>
                <option value="15s">15 Seconds</option>
              </select>
            </div>
          </div>

          <button type="submit" className="generate-btn" disabled={loading}>
            {loading ? 'Generating...' : 'Generate Video (1 Credit)'}
          </button>
        </form>

        <div className="preview-box">
          {loading && <p className="placeholder-text">⏳ असली वीडियो जनरेट हो रहा है...</p>}
          {!loading && !videoUrl && (
            <p className="placeholder-text">यहाँ आपका जनरेट किया हुआ वीडियो दिखेगा</p>
          )}
          {!loading && videoUrl && (
            <div className="demo-result" style={{ width: '100%' }}>
              <video
                src={videoUrl}
                controls
                autoPlay
                loop
                style={{ width: '100%', maxHeight: '340px', borderRadius: '8px' }}
              />
              <p className="prompt-summary">"{prompt}"</p>
              <small>
                Style: {style} | Duration: {duration}
              </small>
            </div>
          )}
        </div>

        <div className="history-section">
          <div className="history-header">
            <h3>History ({history.length})</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={handleNewVideo} className="clear-all-btn">
                + New
              </button>
              {history.length > 0 && (
                <button type="button" onClick={handleClearAll} className="clear-all-btn">
                  Clear All
                </button>
              )}
            </div>
          </div>

          {history.length === 0 ? (
            <p className="empty-history">अभी कोई हिस्ट्री नहीं है।</p>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="history-item"
                  onClick={() => handleSelectHistory(item)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="history-info">
                    <p className="history-prompt">{item.prompt}</p>
                    <small>
                      {item.style} • {item.duration} • {item.time}
                    </small>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteItem(item.id);
                    }}
                    className="delete-btn"
                    title="Delete"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;