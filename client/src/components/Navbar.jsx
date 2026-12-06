import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useAuth } from './AuthContext.jsx';

const baseLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/history', label: 'History' },
  { to: '/about', label: 'About' },
];
const guestLinks = [
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();
  const links = user ? baseLinks : ready ? [baseLinks[2], ...guestLinks] : [baseLinks[2]];

  function handleLogout() {
    setOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <Logo /> <span>Web Scraper</span>
        </Link>
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="primary-nav" aria-label="Primary" className={`nav__links${open ? ' is-open' : ''}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}
              className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
          {user && (
            <>
              <span className="nav__user">{user.name}</span>
              <button type="button" className="nav__btn" onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
