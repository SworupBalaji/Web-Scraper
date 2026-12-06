import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Illustration from '../components/Illustration.jsx';
import { Alert } from '../components/Feedback.jsx';
import { scrapeUrl } from '../services/api.js';
import { validateUrl } from '../utils/format.js';

export default function Home() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    const msg = validateUrl(url);
    setFieldError(msg);
    setApiError('');
    if (msg) return;
    setLoading(true);
    try {
      const record = await scrapeUrl(url.trim());
      navigate(`/results/${record._id}`, { state: { created: true } });
    } catch (err) {
      setApiError(err.message);
      setLoading(false);
    }
  }

  function handleReset() {
    setUrl('');
    setFieldError('');
    setApiError('');
  }

  return (
    <section className="hero">
      <div className="hero__text">
        <h1>Web Scraper</h1>
        <p className="lead">
          Paste a website address and see the title, headings, links and products a scraper would collect.
          Each run is saved to your history. This version uses sample data, so no live site is contacted.
        </p>
        <form className="card form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="url">Website URL</label>
          <input
            id="url" type="url" inputMode="url" autoComplete="url" placeholder="https://www.example.com"
            value={url} onChange={(e) => setUrl(e.target.value)}
            aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? 'url-error' : 'url-hint'}
            disabled={loading}
          />
          {fieldError ? <p id="url-error" className="field-error">{fieldError}</p>
            : <p id="url-hint" className="hint">Include http:// or https://</p>}
          {apiError && <Alert>{apiError}</Alert>}
          <div className="form__actions">
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? (<><span className="spinner spinner--sm" aria-hidden="true" /> Scraping…</>) : 'Scrape Website'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={handleReset} disabled={loading}>Clear</button>
          </div>
        </form>
      </div>
      <div className="hero__art"><Illustration /></div>
    </section>
  );
}
