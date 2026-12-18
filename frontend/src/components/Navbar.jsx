import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Button from './Button';

export default function Navbar({ slideLinks, activeSlide, onSelectSlide }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast('Logged out successfully.');
    navigate('/');
  };

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <Link to="/" className="brand-mark" onClick={() => setMobileOpen(false)}>
          <span className="brand-dot" aria-hidden="true" />
          <span>SkillSwap</span>
        </Link>

        {isHome && slideLinks ? (
          <nav className="nav-links" aria-label="Presentation slides">
            {slideLinks.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`nav-link ${activeSlide === idx ? 'is-active' : ''}`}
                style={{ border: 'none', background: activeSlide === idx ? 'var(--accent-tint)' : 'transparent' }}
                onClick={() => onSelectSlide(idx)}
              >
                {slide.label}
              </button>
            ))}
          </nav>
        ) : isAuthenticated ? (
          <nav className="nav-links" aria-label="Application navigation">
            <NavLink
              to="/discover"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              Discover
            </NavLink>
            <NavLink
              to="/matches"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              Perfect Matches
            </NavLink>
            <NavLink
              to="/swaps"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              My Swaps
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              My Profile
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                Admin
              </NavLink>
            )}
          </nav>
        ) : null}

        <div className="nav-actions nav-actions-desktop">
          {isAuthenticated ? (
            <>
              {isHome && (
                <Link to="/discover" className="btn btn-secondary btn-sm">
                  Open App
                </Link>
              )}
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user?.name}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Log out">
                <LogOut size={15} />
                <span>Log out</span>
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join Community
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}>
        {isHome && slideLinks && (
          <>
            {slideLinks.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`nav-link ${activeSlide === idx ? 'is-active' : ''}`}
                style={{ textAlign: 'left', border: 'none' }}
                onClick={() => {
                  onSelectSlide(idx);
                  setMobileOpen(false);
                }}
              >
                {String(idx + 1).padStart(2, '0')} — {slide.label}
              </button>
            ))}
          </>
        )}

        {isAuthenticated ? (
          <>
            <NavLink
              to="/discover"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              Discover
            </NavLink>
            <NavLink
              to="/matches"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              Perfect Matches
            </NavLink>
            <NavLink
              to="/swaps"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              My Swaps
            </NavLink>
            <NavLink
              to="/profile"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              My Profile
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className="nav-link"
                onClick={() => setMobileOpen(false)}
              >
                Admin
              </NavLink>
            )}
            <button
              type="button"
              className="nav-link"
              style={{ textAlign: 'left', border: 'none', color: 'var(--danger)' }}
              onClick={handleLogout}
            >
              Log out
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: 10, paddingTop: 8 }}>
            <Link
              to="/login"
              className="btn btn-secondary btn-sm"
              onClick={() => setMobileOpen(false)}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="btn btn-primary btn-sm"
              onClick={() => setMobileOpen(false)}
            >
              Join Community
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
