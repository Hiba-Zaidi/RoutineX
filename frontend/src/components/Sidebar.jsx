import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { path: '/courses', icon: '📚', label: 'Courses' },
  { path: '/planner', icon: '📅', label: 'Planner' },
  { path: '/progress', icon: '📊', label: 'Progress' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && window.innerWidth <= 768 && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 99,
            backdropFilter: 'blur(2px)',
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          display: window.innerWidth <= 768 ? 'flex' : 'none',
          position: 'fixed',
          bottom: window.innerWidth <= 480 ? 16 : 20,
          right: window.innerWidth <= 480 ? 16 : 20,
          zIndex: 200,
          width: window.innerWidth <= 480 ? 48 : 52,
          height: window.innerWidth <= 480 ? 48 : 52,
          borderRadius: '50%',
          background: 'var(--accent)',
          color: 'white',
          fontSize: window.innerWidth <= 480 ? 20 : 22,
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 30px var(--accent-glow)',
          border: 'none',
          cursor: 'pointer',
        }}
        className="mobile-menu-btn"
      >
      >
        {mobileOpen ? '✕' : '☰'}
      </button>

      <aside style={{
        position: 'fixed',
        left: 0, top: 0, bottom: 0,
        width: window.innerWidth <= 1024 ? 240 : 260,
        background: 'var(--bg2)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: window.innerWidth <= 768 ? '20px 12px' : '24px 16px',
        zIndex: 100,
        transition: 'transform 0.3s ease',
        transform: window.innerWidth <= 768 && !mobileOpen ? 'translateX(-100%)' : 'translateX(0)',
      }}>
        {/* Logo */}
        <div style={{ padding: '0 8px 24px', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, var(--accent), #5b3fd4)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 800, color: 'white',
              fontFamily: 'var(--font-display)',
              boxShadow: '0 0 20px var(--accent-glow)',
            }}>R</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>
                RoutineX
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: -2 }}>Smart Learning</div>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map(({ path, icon, label }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/dashboard'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px',
                borderRadius: 'var(--radius)',
                fontSize: 14, fontWeight: 500,
                color: isActive ? 'white' : 'var(--text2)',
                background: isActive ? 'var(--accent)' : 'transparent',
                boxShadow: isActive ? '0 0 20px var(--accent-glow)' : 'none',
                transition: 'var(--transition)',
              })}
              onMouseEnter={e => {
                if (!e.currentTarget.classList.contains('active')) {
                  e.currentTarget.style.background = 'var(--bg3)';
                  e.currentTarget.style.color = 'var(--text)';
                }
              }}
              onMouseLeave={e => {
                if (!e.currentTarget.style.boxShadow.includes('20px')) {
                  e.currentTarget.style.background = '';
                  e.currentTarget.style.color = '';
                }
              }}
              onClick={() => window.innerWidth <= 768 && setMobileOpen(false)}
            >
              <span style={{ fontSize: 18 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 16 }}>
          {user && (
            <div style={{ padding: '8px 12px', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36,
                  background: 'linear-gradient(135deg, var(--accent), var(--green))',
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700, fontSize: 14, color: 'white',
                }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>🔥 {user.streak || 0} day streak</div>
                </div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
