import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Spinner, Alert, SimBadge } from '../components/Feedback.jsx';
import { getRecord } from '../services/api.js';
import { formatDate, formatPrice } from '../utils/format.js';

export default function Details() {
  const { id } = useParams();
  const { state } = useLocation();
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setRecord(null);
    setError('');
    getRecord(id)
      .then((r) => active && setRecord(r))
      .catch((e) => active && setError(e.message));
    return () => { active = false; };
  }, [id]);

  const back = (
    <p className="crumbs">
      <Link to="/history">← Back to History</Link> <span aria-hidden="true">|</span> <Link to="/">Scrape another site</Link>
    </p>
  );

  if (error) {
    return (
      <section>
        {back}
        <h1>Record unavailable</h1>
        <Alert>{error}</Alert>
      </section>
    );
  }
  if (!record) return <section>{back}<Spinner label="Loading record…" /></section>;

  const { headings = [], links = [], products = [] } = record;
  return (
    <section>
      {back}
      <h1>Scraped Website Details</h1>
      {state && state.created && <Alert kind="success">Saved to the database. It now appears in History.</Alert>}
      <div className="card info">
        <dl>
          <div><dt>Website URL</dt><dd className="mono wrap-url">{record.url}</dd></div>
          <div><dt>Page title</dt><dd>{record.pageTitle}</dd></div>
          <div><dt>Scraped on</dt><dd>{formatDate(record.scrapedDate)}</dd></div>
          <div><dt>Data source</dt><dd><SimBadge /> No live request was made.</dd></div>
        </dl>
      </div>

      <div className="grid">
        <article className="card">
          <h2>Headings <span className="count">{headings.length}</span></h2>
          {headings.length === 0 ? <p className="hint">No headings were found.</p> : (
            <ul className="list">
              {headings.map((h, i) => (
                <li key={`${h}-${i}`}><span className="tag">{i === 0 ? 'H1' : 'H2'}</span> {h}</li>
              ))}
            </ul>
          )}
        </article>
        <article className="card">
          <h2>Links <span className="count">{links.length}</span></h2>
          {links.length === 0 ? <p className="hint">No links were found.</p> : (
            <ul className="list">
              {links.map((l, i) => (
                <li key={`${l.url}-${i}`}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
                  <span className="mono wrap-url small">{l.url}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="hint">Sample links built from the submitted domain.</p>
        </article>
      </div>

      <article className="card">
        <h2>Products <span className="count">{products.length}</span></h2>
        {products.length === 0 ? <p className="hint">This sample page has no products.</p> : (
          <div className="table-wrap">
            <table className="table table--plain">
              <thead><tr><th scope="col">Product name</th><th scope="col">Sample price</th><th scope="col">URL</th></tr></thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={`${p.name}-${i}`}>
                    <td data-label="Product name">{p.name}</td>
                    <td data-label="Sample price">{formatPrice(p.price, p.currency)}</td>
                    <td data-label="URL" className="mono wrap-url small">{p.url || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="hint">Sample products and prices for demonstration only.</p>
      </article>
    </section>
  );
}
