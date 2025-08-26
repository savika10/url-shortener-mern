import React, { useState, useEffect } from 'react';
import { urlService } from '../services/api';

const AdminPanel = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsAuthenticated(true);
      fetchUrls();
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await urlService.adminLogin(password);
      localStorage.setItem('adminToken', result.token);
      setIsAuthenticated(true);
      setPassword('');
      fetchUrls();
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchUrls = async () => {
    try {
      const data = await urlService.getAllUrls();
      setUrls(data);
    } catch (error) {
      setError('Failed to fetch URLs');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this URL?')) {
      try {
        await urlService.deleteUrl(id);
        setUrls(urls.filter(url => url._id !== id));
      } catch (error) {
        setError('Failed to delete URL');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setUrls([]);
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login">
        <div className="container">
          <h2>Admin Login</h2>
          <form onSubmit={handleLogin} className="login-form">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
              className="password-input"
            />
            <button 
              type="submit" 
              disabled={loading}
              className="login-btn"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          {error && <div className="error-message">{error}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="container">
        <div className="admin-header">
          <h2>Admin Panel</h2>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="stats-summary">
          <div className="stat-card">
            <h3>Total URLs</h3>
            <span className="stat-number">{urls.length}</span>
          </div>
          <div className="stat-card">
            <h3>Total Clicks</h3>
            <span className="stat-number">
              {urls.reduce((sum, url) => sum + url.clicks, 0)}
            </span>
          </div>
        </div>

        <div className="urls-table">
          <h3>All Shortened URLs</h3>
          {urls.length === 0 ? (
            <p>No URLs found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Short Code</th>
                  <th>Original URL</th>
                  <th>Clicks</th>
                  <th>Created</th>
                  <th>Last Accessed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {urls.map((url) => (
                  <tr key={url._id}>
                    <td>
                      <a 
                        href={url.shortUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="short-code-link"
                      >
                        {url.shortCode}
                      </a>
                    </td>
                    <td className="original-url-cell">
                      <a 
                        href={url.originalUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        title={url.originalUrl}
                      >
                        {url.originalUrl.length > 50 
                          ? url.originalUrl.substring(0, 50) + '...' 
                          : url.originalUrl}
                      </a>
                    </td>
                    <td className="clicks-cell">{url.clicks}</td>
                    <td>{new Date(url.createdAt).toLocaleDateString()}</td>
                    <td>
                      {url.lastAccessed 
                        ? new Date(url.lastAccessed).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td>
                      <button 
                        onClick={() => handleDelete(url._id)}
                        className="delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;