import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Landing.module.css';

const Landing = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.mesh} aria-hidden />
      <div className={styles.gridPattern} aria-hidden />

      <header className={styles.nav}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark}>R</span>
          RoutineX
        </Link>
        <div className={styles.navActions}>
          <Link to="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <Link to="/signup" className="btn btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          Smart learning, organized
        </div>
        <h1>
          Your courses, schedule, and progress — <span>in one place</span>
        </h1>
        <p className={styles.heroLead}>
          RoutineX helps you plan study blocks, track courses from YouTube to Coursera, and stay motivated with streaks and insights built for serious learners.
        </p>
        <div className={styles.heroCtas}>
          <Link to="/signup" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 15 }}>
            Start for free
          </Link>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '12px 28px', fontSize: 15 }}>
            I have an account
          </Link>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroVisualInner}>
            <div className={styles.mockCard}>
              <h4>Today</h4>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>3 tasks</div>
              <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>Planner · focus blocks</p>
            </div>
            <div className={styles.mockCard}>
              <h4>In progress</h4>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>4 courses</div>
              <div className={styles.mockBar}>
                <div className={styles.mockBarFill} />
              </div>
            </div>
            <div className={styles.mockCard}>
              <h4>Streak</h4>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                🔥 12 days
              </div>
              <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>Keep it going</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.sectionTitle}>
          <h2>Everything you need to learn on your terms</h2>
          <p>Built for self-directed learners who juggle platforms, deadlines, and real life.</p>
        </div>
        <div className={styles.featureGrid}>
          <article className={styles.featureCard}>
            <div className={styles.featureIcon}>📚</div>
            <h3>Unified course hub</h3>
            <p>Add links, categories, and progress in one dashboard—whether you learn on YouTube, Udemy, or elsewhere.</p>
          </article>
          <article className={styles.featureCard}>
            <div className={styles.featureIcon}>📅</div>
            <h3>Planner that fits you</h3>
            <p>Schedule study sessions, revision, and breaks. Link tasks to courses so every block has a purpose.</p>
          </article>
          <article className={styles.featureCard}>
            <div className={styles.featureIcon}>📊</div>
            <h3>Progress you can feel</h3>
            <p>Charts, completion rates, and streaks turn consistency into momentum—not guilt.</p>
          </article>
        </div>
      </section>

      <section className={styles.ctaBand}>
        <h2>Ready to build a routine that lasts?</h2>
        <p>Create an account in seconds. No credit card required—just your goals and a bit of focus.</p>
        <Link to="/signup" className="btn btn-primary" style={{ padding: '12px 32px', fontSize: 15 }}>
          Create your free account
        </Link>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <div className={styles.logo} style={{ marginBottom: 4 }}>
              <span className={styles.logoMark}>R</span>
              RoutineX
            </div>
            <p>
              RoutineX Inc. builds tools for lifelong learners. We believe structured habits and clear progress
              beat endless bookmark tabs—so you can learn deeply, not just endlessly.
            </p>
          </div>
          <div className={styles.footerCol}>
            <h4>Product</h4>
            <ul>
              <li>
                <Link to="/signup">Get started</Link>
              </li>
              <li>
                <Link to="/login">Sign in</Link>
              </li>
            </ul>
          </div>
          <div className={styles.footerCol}>
            <h4>Company</h4>
            <ul>
              <li>
                <span style={{ color: 'var(--text2)', fontSize: 14 }}>About us</span>
              </li>
              <li>
                <span style={{ color: 'var(--text2)', fontSize: 14 }}>Careers</span>
              </li>
              <li>
                <a href="mailto:hello@routinex.app">Contact</a>
              </li>
            </ul>
          </div>
          <div className={styles.footerCol}>
            <h4>Legal</h4>
            <ul>
              <li>
                <span style={{ color: 'var(--text2)', fontSize: 14 }}>Privacy</span>
              </li>
              <li>
                <span style={{ color: 'var(--text2)', fontSize: 14 }}>Terms</span>
              </li>
            </ul>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>© {new Date().getFullYear()} RoutineX Inc. All rights reserved.</span>
          <span>
            Made for learners everywhere ·{' '}
            <a href="mailto:hello@routinex.app">hello@routinex.app</a>
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
