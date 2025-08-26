import React, { useState } from 'react';
import { urlService } from '../services/api';

const UrlShortener = () => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortenedUrl, setShortenedUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShortenedUrl(null);

    try {
      const result = await urlService.shortenUrl(originalUrl);
      setShortenedUrl(result);
      setOriginalUrl('');
    } catch (error) {
      setError(error.response?.data?.error || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('URL copied to clipboard!');
  };

  return (
    <div className="url-shortener">
      <div className="container">
        <h1>URL Shortener</h1>
        <p className="subtitle">Shorten your long URLs quickly and easily</p>
        
        <form onSubmit={handleSubmit} className="url-form">
          <div className="input-group">
            <input
              type="url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="Enter your long URL here..."
              required
              className="url-input"
            />
            <button 
              type="submit" 
              disabled={loading}
              className="shorten-btn"
            >
              {loading ? 'Shortening...' : 'Shorten URL'}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {shortenedUrl && (
          <div className="result">
            <h3>Your shortened URL is ready!</h3>
            <div className="url-result">
              <div className="url-info">
                <strong>Short URL:</strong>
                <div className="url-display">
                  <a 
                    href={shortenedUrl.shortUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="short-url"
                  >
                    {shortenedUrl.shortUrl}
                  </a>
                  <button 
                    onClick={() => copyToClipboard(shortenedUrl.shortUrl)}
                    className="copy-btn"
                  >
                    Copy
                  </button>
                </div>
              </div>
              
              <div className="url-info">
                <strong>Original URL:</strong>
                <div className="original-url">
                  {shortenedUrl.originalUrl}
                </div>
              </div>

              <div className="stats">
                <span>Clicks: {shortenedUrl.clicks}</span>
                <span>Created: {new Date(shortenedUrl.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UrlShortener;