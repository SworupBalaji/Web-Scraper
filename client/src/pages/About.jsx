import { Link } from 'react-router-dom';

export default function About() {
  return (
    <section className="prose">
      <h1>About Web Scraper</h1>
      <p className="lead">A MERN project that shows what a scraper reports about a website and keeps a history of every run.</p>
      <div className="card">
        <h2>How to use it</h2>
        <ol>
          <li><Link to="/register">Register</Link> or <Link to="/login">log in</Link>.</li>
          <li>On <Link to="/">Home</Link>, enter a URL that starts with http:// or https://.</li>
          <li>Select <strong>Scrape Website</strong>. The details page opens with the title, headings, links and products.</li>
          <li>Open <Link to="/history">History</Link> to see saved scrapes and select <strong>View Details</strong> on any row, or <strong>Delete</strong> your own records.</li>
        </ol>
      </div>
      <div className="card">
        <h2>Simulated data</h2>
        <p>The server never fetches the address you enter. It builds sample results from the domain name, so the same URL always gives the same data. Every record is stored in MongoDB (database <code>webscraper</code>, collection <code>scraped_data</code>).</p>
      </div>
    </section>
  );
}
