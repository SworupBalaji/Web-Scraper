import { Link } from 'react-router-dom';
import { Empty } from '../components/Feedback.jsx';

export default function NotFound() {
  return (
    <Empty title="Page not found">
      <p>That address doesn’t exist in this app.</p>
      <Link className="btn btn--primary" to="/">Go to Home</Link>
    </Empty>
  );
}
