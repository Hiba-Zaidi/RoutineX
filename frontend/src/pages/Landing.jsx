import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import styles from './Landing.module.css';

const Landing = () => {
  const { user, loading } = useAuth();
  const [offset, setOffset] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactStatus, setContactStatus] = useState('');
  const contactRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setOffset(window.scrollY / 15);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMenuOpen && !event.target.closest('.navActions')) {
        closeMenu();
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const scrollToContact = () => contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const submitContact = async (e) => {
    e.preventDefault();
    setContactStatus('');
    setContactLoading(true);
    try {
      await axios.post('/api/contact', contactForm);
      setContactStatus('Thank you! We received your request and will reply soon.');
      setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
      toast.success('Message sent successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send your request right now');
    } finally {
      setContactLoading(false);
    }
  };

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
      <div className={`${styles.mesh} ${isMenuOpen ? styles.blurred : ''}`} aria-hidden style={{ transform: `translate3d(0, ${offset}px, 0)` }} />
      <div className={`${styles.gridPattern} ${isMenuOpen ? styles.blurred : ''}`} aria-hidden style={{ transform: `translate3d(0, ${offset / 1.8}px, 0)` }} />

      {/* Floating Elements */}
      <div className={`${styles.floatingElements} ${isMenuOpen ? styles.blurred : ''}`} aria-hidden>
        <div className={styles.triangle} style={{ transform: `translate(${mousePos.x * 20 - 10}px, ${mousePos.y * 20 - 10 + offset * 0.5}px)` }} />
        <div className={styles.triangle} style={{ transform: `translate(${mousePos.x * -15 + 15}px, ${mousePos.y * -15 + 15 + offset * 0.3}px)` }} />
        <div className={styles.triangle} style={{ transform: `translate(${mousePos.x * 25 - 25}px, ${mousePos.y * 25 - 25 + offset * 0.7}px)` }} />
        <div className={styles.circle} style={{ transform: `translate(${mousePos.x * -20 + 20}px, ${mousePos.y * -20 + 20 + offset * 0.4}px)` }} />
        <div className={styles.circle} style={{ transform: `translate(${mousePos.x * 30 - 30}px, ${mousePos.y * 30 - 30 + offset * 0.6}px)` }} />
        <div className={styles.arc} style={{ transform: `translate(${mousePos.x * 15 - 15}px, ${mousePos.y * 15 - 15 + offset * 0.2}px)` }} />
        <div className={styles.arc} style={{ transform: `translate(${mousePos.x * -25 + 25}px, ${mousePos.y * -25 + 25 + offset * 0.8}px)` }} />
        <div className={styles.dot} style={{ transform: `translate(${mousePos.x * 10 - 5}px, ${mousePos.y * 10 - 5 + offset * 0.1}px)` }} />
        <div className={styles.dot} style={{ transform: `translate(${mousePos.x * -10 + 10}px, ${mousePos.y * -10 + 10 + offset * 0.9}px)` }} />
        <div className={styles.dot} style={{ transform: `translate(${mousePos.x * 35 - 35}px, ${mousePos.y * 35 - 35 + offset * 0.5}px)` }} />
      </div>

      <header className={styles.nav}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark}>R</span>
          <span className={styles.routineXText}>RoutineX</span>
        </Link>
        <div className={styles.navActions}>
          <Link to="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <button
            type="button"
            className={styles.hamburgerMenu}
            onClick={toggleMenu}
            aria-label="Menu"
          >
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
          </button>
          {isMenuOpen && (
            <div className={styles.menuDropdown}>
              <div className={styles.menuHeader}>
                <h3>Resources</h3>
                <button
                  type="button"
                  className={styles.closeMenu}
                  onClick={closeMenu}
                  aria-label="Close menu"
                >
                  ×
                </button>
              </div>
              <div className={styles.resourcesSection}>
                <h4>Engineering Courses</h4>
                <div className={styles.courseList}>
                  <a
                    href="https://www.youtube.com/@sheryians"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.courseItem}
                    onClick={closeMenu}
                  >
                    <div className={styles.courseIcon}>🌐</div>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseTitle}>Web Development & Full Stack</div>
                      <div className={styles.courseChannel}>Sheryians Coding School</div>
                    </div>
                  </a>
                  <a
                    href="https://www.youtube.com/@takeUforward"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.courseItem}
                    onClick={closeMenu}
                  >
                    <div className={styles.courseIcon}>📊</div>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseTitle}>Data Structures & Algorithms</div>
                      <div className={styles.courseChannel}>Take U Forward (TUF)</div>
                    </div>
                  </a>
                  <a
                    href="https://www.youtube.com/@ApnaCollegeOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.courseItem}
                    onClick={closeMenu}
                  >
                    <div className={styles.courseIcon}>⚡</div>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseTitle}>C++ Programming</div>
                      <div className={styles.courseChannel}>Apna College</div>
                    </div>
                  </a>
                  <a
                    href="https://www.youtube.com/@chaiaurcode"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.courseItem}
                    onClick={closeMenu}
                  >
                    <div className={styles.courseIcon}>🐍</div>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseTitle}>Python Programming</div>
                      <div className={styles.courseChannel}>Chai or Code</div>
                    </div>
                  </a>
                  <a
                    href="https://www.youtube.com/@CodeWithHarry"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.courseItem}
                    onClick={closeMenu}
                  >
                    <div className={styles.courseIcon}>💻</div>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseTitle}>Full Stack Web Development</div>
                      <div className={styles.courseChannel}>Code With Harry</div>
                    </div>
                  </a>
                  <a
                    href="https://www.youtube.com/@GeeksforGeeksVideos"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.courseItem}
                    onClick={closeMenu}
                  >
                    <div className={styles.courseIcon}>🎯</div>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseTitle}>Programming & DSA</div>
                      <div className={styles.courseChannel}>GeeksforGeeks</div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <section className={`${styles.hero} ${isMenuOpen ? styles.blurred : ''}`}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          Smart learning, organized
        </div>
        <h1>
          Your courses, schedule, and progress — <span>in one place</span>
        </h1>
        <p className={styles.heroLead}>
          RoutineX helps you plan study blocks, track top YouTube and multi-platform resources, and stay motivated with built-in reminders, streaks, and clear progress.
        </p>
        <div className={styles.heroCtas}>
          <Link to="/signup" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 15 }}>
            Start for free
          </Link>
          <button type="button" onClick={scrollToContact} className="btn btn-secondary" style={{ padding: '12px 28px', fontSize: 15 }}>
            Get in touch
          </button>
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

      <section className={`${styles.features} ${isMenuOpen ? styles.blurred : ''}`}>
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

      <section className={`${styles.ctaBand} ${isMenuOpen ? styles.blurred : ''}`}>
        <h2>Ready to build a routine that lasts?</h2>
        <p>Create an account in seconds. No credit card required—just your goals and a bit of focus.</p>
        <Link to="/signup" className="btn btn-primary" style={{ padding: '12px 32px', fontSize: 15 }}>
          Create your free account
        </Link>
      </section>

      <section className={`${styles.contactSection} ${isMenuOpen ? styles.blurred : ''}`} ref={contactRef}>
        <div className={styles.sectionTitle}>
          <h2>Get in touch</h2>
          <p>Reach out with your name, number, email, and the issue you're facing. We respond quickly and share paid course access updates when requested.</p>
        </div>
        <div className={styles.contactGrid}>
          <div className={styles.contactInfo}>
            <div className={styles.contactCard}>
              <h3>Contact emails</h3>
              <p>hibaalizaidi21@gmail.com</p>
              <p>Zaidali9759@gmail.com</p>
              <p>+91 8958650727</p>
              <p>+91 9759159335</p>
            </div>
            <div className={styles.contactCard}>
              <h3>Team roles</h3>
              <ul className={styles.roleList}>
                <li>Main Developer: Hiba Zaidi</li>
                <li>Co-developer: Zaid Ali</li>
                <li>Content-provider: Abdul Kalam</li>
              </ul>
            </div>
            <div className={styles.contactCard}>
              <h3>Paid course updates</h3>
              <p>Request a paid course and we will update you on availability, access, and next steps.</p>
            </div>
          </div>
          <form className={styles.contactForm} onSubmit={submitContact}>
            {contactStatus && <div className={styles.contactStatus}>{contactStatus}</div>}
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input
                className="input"
                value={contactForm.name}
                onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="input-group">
              <label className="input-label">Email</label>
              <input
                type="email"
                className="input"
                value={contactForm.email}
                onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Phone</label>
                <input
                  className="input"
                  value={contactForm.phone}
                  onChange={e => setContactForm(f => ({ ...f, phone: e.target.value }))}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Subject</label>
                <input
                  className="input"
                  value={contactForm.subject}
                  onChange={e => setContactForm(f => ({ ...f, subject: e.target.value }))}
                  placeholder="Issue, request, or question"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">How can we help?</label>
              <textarea
                className="input"
                value={contactForm.message}
                onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))}
                required
                rows={5}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={contactLoading}>
              {contactLoading ? 'Sending...' : 'Submit request'}
            </button>
          </form>
        </div>
      </section>

      <footer className={`${styles.footer} ${isMenuOpen ? styles.blurred : ''}`}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <div className={styles.logo} style={{ marginBottom: 4 }}>
              <span className={styles.logoMark}>R</span>
              <span className={styles.routineXText}>RoutineX</span>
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
