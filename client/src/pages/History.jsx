import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Spinner, Alert, Empty } from '../components/Feedback.jsx';
import { getHistory, deleteRecord } from '../services/api.js';
import { formatDate } from '../utils/format.js';

export default function History() {
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setRecords(await getHistory());
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id) {
    setBusyId(id);
    setActionError('');
    try {
      await deleteRecord(id);
      setRecords((prev) => prev.filter((r) => r._id !== id));
      setConfirmId(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? records.filter((r) => r.url.toLowerCase().includes(q) || r.pageTitle.toLowerCase().includes(q)) : records;
  }, [records, query]);

  return (
    <section>
      <h1>Scraping History</h1>
      <p className="lead">Every scrape saved in MongoDB, newest first.</p>
      {status === 'loading' && <Spinner label="Loading history…" />}
      {status === 'error' && (
        <div className="state">
          <Alert>{error}</Alert>
          <button type="button" className="btn btn--primary" onClick={load}>Try again</button>
        </div>
      )}
      {status === 'ready' && records.length === 0 && (
        <Empty title="No scrapes yet">
          <p>Scrape a website and it will show up here.</p>
          <Link className="btn btn--primary" to="/">Scrape a website</Link>
        </Empty>
      )}
      {status === 'ready' && records.length > 0 && (
        <>
          <div className="toolbar">
            <label htmlFor="search" className="sr-only">Filter by URL or title</label>
            <input id="search" type="search" placeholder="Filter by URL or title" value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="hint" aria-live="polite">{shown.length} of {records.length} records</span>
          </div>
          {actionError && <Alert>{actionError}</Alert>}
          {shown.length === 0 ? (
            <Empty title="No matches"><p>No record matches “{query}”.</p></Empty>
          ) : (
            <div className="card table-wrap">
              <table className="table">
                <thead>
                  <tr><th scope="col">#</th><th scope="col">Website URL</th><th scope="col">Page title</th><th scope="col">Scraped on</th><th scope="col">Actions</th></tr>
                </thead>
                <tbody>
                  {shown.map((r, i) => (
                    <tr key={r._id}>
                      <td data-label="#">{i + 1}</td>
                      <td data-label="Website URL" className="url-cell">
                        <span className="mono wrap-url">{r.url}</span>
                        {r.origin === 'seed' && <span className="badge">Seed sample</span>}
                      </td>
                      <td data-label="Page title">{r.pageTitle}</td>
                      <td data-label="Scraped on">{formatDate(r.scrapedDate)}</td>
                      <td data-label="Actions">
                        <div className="row-actions">
                          <Link className="btn btn--small" to={`/results/${r._id}`} aria-label={`View details for ${r.url}`}>View Details</Link>
                          {r.origin !== 'seed' && (confirmId === r._id ? (
                            <>
                              <button type="button" className="btn btn--small btn--danger" disabled={busyId === r._id} onClick={() => handleDelete(r._id)} aria-label={`Confirm delete ${r.url}`}>
                                {busyId === r._id ? 'Deleting…' : 'Confirm'}
                              </button>
                              <button type="button" className="btn btn--small btn--ghost" disabled={busyId === r._id} onClick={() => setConfirmId(null)}>Cancel</button>
                            </>
                          ) : (
                            <button type="button" className="btn btn--small btn--ghost" onClick={() => { setActionError(''); setConfirmId(r._id); }} aria-label={`Delete ${r.url}`}>Delete</button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
