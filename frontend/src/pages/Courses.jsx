import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const PLATFORMS = ['YouTube', 'Udemy', 'Coursera', 'Other'];
const CATEGORIES = ['General', 'Programming', 'Design', 'Math', 'Science', 'Language', 'Business', 'Other'];
const STATUS_COLORS = { 'not-started': 'blue', 'in-progress': 'yellow', 'completed': 'green' };
const STATUS_LABELS = { 'not-started': 'Not Started', 'in-progress': 'In Progress', 'completed': 'Completed' };

const defaultForm = { title: '', description: '', url: '', platform: 'Other', category: 'General', totalHours: '', notes: '' };

const CourseModal = ({ course, onClose, onSave }) => {
  const [form, setForm] = useState(course ? { ...course, totalHours: course.totalHours || '' } : defaultForm);
  const [loading, setLoading] = useState(false);

  const handleUrlChange = (url) => {
    let platform = 'Other';
    if (url.includes('youtube.com') || url.includes('youtu.be')) platform = 'YouTube';
    else if (url.includes('udemy.com')) platform = 'Udemy';
    else if (url.includes('coursera.org')) platform = 'Coursera';
    setForm(f => ({ ...f, url, platform }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res;
      if (course) {
        res = await axios.put(`/api/courses/${course._id}`, form);
      } else {
        res = await axios.post('/api/courses', form);
      }
      toast.success(course ? 'Course updated!' : 'Course added!');
      onSave(res.data.course);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{course ? 'Edit Course' : 'Add New Course'}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '4px 8px' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group">
            <label className="input-label">Course Title *</label>
            <input className="input" placeholder="e.g. React for Beginners" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="input-group">
            <label className="input-label">URL (YouTube, Udemy, etc.)</label>
            <input className="input" placeholder="https://..." value={form.url}
              onChange={e => handleUrlChange(e.target.value)} />
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Platform</label>
              <select className="input" value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
                {PLATFORMS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Category</label>
              <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Total Hours</label>
            <input className="input" type="number" min="0" placeholder="e.g. 10" value={form.totalHours}
              onChange={e => setForm(f => ({ ...f, totalHours: e.target.value }))} />
          </div>
          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea className="input" placeholder="What will you learn?" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="input-group">
            <label className="input-label">Notes</label>
            <textarea className="input" placeholder="Personal notes..." value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : course ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ProgressModal = ({ course, onClose, onUpdate }) => {
  const [progress, setProgress] = useState(course.progress || 0);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await axios.patch(`/api/courses/${course._id}/progress`, { progress: Number(progress) });
      toast.success('Progress updated!');
      onUpdate(data.course);
    } catch (err) {
      toast.error('Failed to update progress');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 360 }}>
        <div className="modal-header">
          <h2>Update Progress</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '4px 8px' }}>✕</button>
        </div>
        <div style={{ marginBottom: 8, fontSize: 14, color: 'var(--text2)' }}>{course.title}</div>
        <div style={{ margin: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>Progress</span>
            <span style={{ fontWeight: 700, color: 'var(--accent2)', fontFamily: 'var(--font-display)', fontSize: 20 }}>{progress}%</span>
          </div>
          <input type="range" min="0" max="100" value={progress}
            onChange={e => setProgress(e.target.value)}
            style={{ width: '100%', accentColor: 'var(--accent)' }} />
          <div className="progress-bar" style={{ marginTop: 10 }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
};

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [progressCourse, setProgressCourse] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      setCourses(data.courses);
    } catch (err) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await axios.delete(`/api/courses/${id}`);
      setCourses(prev => prev.filter(c => c._id !== id));
      toast.success('Course deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleSave = (course) => {
    if (editCourse) {
      setCourses(prev => prev.map(c => c._id === course._id ? course : c));
    } else {
      setCourses(prev => [course, ...prev]);
    }
    setShowModal(false);
    setEditCourse(null);
  };

  const handleProgressUpdate = (course) => {
    setCourses(prev => prev.map(c => c._id === course._id ? course : c));
    setProgressCourse(null);
  };

  const platformPriority = (platform) => {
    if (platform === 'YouTube') return 0;
    if (platform === 'Udemy') return 1;
    if (platform === 'Coursera') return 2;
    return 3;
  };

  const topResources = [...courses]
    .sort((a, b) => platformPriority(a.platform) - platformPriority(b.platform) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const filtered = courses.filter(c => {
    const matchStatus = filter === 'all' || c.status === filter;
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      {topResources.length > 0 && (
        <section style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: 22, marginBottom: 6 }}>Top Resources</h2>
              <p style={{ color: 'var(--text2)', maxWidth: 540 }}>Top YouTube courses are surfaced first, with other platform content featured alongside. Focus on the next three courses and track progress with planner reminders.</p>
            </div>
            <span className="badge badge-purple" style={{ alignSelf: 'center' }}>Up to 3 active courses</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 18 }}>
            {topResources.map(course => (
              <div key={course._id} className="card" style={{ padding: 18, minHeight: 220, display: 'flex', flexDirection: 'column', gap: 12, cursor: 'grab' }} draggable>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 6 }}>Featured</div>
                    <h3 style={{ fontSize: 18, margin: 0 }}>{course.title}</h3>
                  </div>
                  <span className={`badge badge-${course.platform === 'YouTube' ? 'red' : course.platform === 'Udemy' ? 'yellow' : 'blue'}`}>{course.platform}</span>
                </div>
                <p style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.6, flex: 1 }}>{course.description || 'Quick access to your next learning resource.'}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <button className="btn btn-secondary" onClick={() => setProgressCourse(course)} style={{ flex: 1, justifyContent: 'center', fontSize: 13 }}>Update progress</button>
                  <a href={course.url || '#'} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: 13 }}>Open course</a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1>My Courses</h1>
          <p>{courses.length} courses in your library</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditCourse(null); setShowModal(true); }}>
          + Add Course
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input className="input" placeholder="🔍 Search courses..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: 240 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'not-started', 'in-progress', 'completed'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 14px', fontSize: 13 }}>
              {s === 'all' ? 'All' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📚</div>
          <h3>{search || filter !== 'all' ? 'No courses found' : 'No courses yet'}</h3>
          <p>{search || filter !== 'all' ? 'Try changing your filters' : 'Add your first course to get started'}</p>
          {!search && filter === 'all' && (
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}>
              + Add Course
            </button>
          )}
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(course => (
            <div key={course._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden' }}>
              {/* Thumbnail */}
              <div style={{ position: 'relative', height: 140, background: 'var(--bg3)', flexShrink: 0 }}>
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>
                    {course.platform === 'YouTube' ? '▶️' : course.platform === 'Udemy' ? '🎓' : '📘'}
                  </div>
                )}
                <div style={{ position: 'absolute', top: 10, right: 10 }}>
                  <span className={`badge badge-${STATUS_COLORS[course.status]}`}>{STATUS_LABELS[course.status]}</span>
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3, marginBottom: 4 }}>{course.title}</h3>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className="badge badge-purple">{course.platform}</span>
                    <span className="badge badge-blue">{course.category}</span>
                  </div>
                </div>

                {course.description && (
                  <p style={{ fontSize: 13, color: 'var(--text2)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {course.description}
                  </p>
                )}

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: 'var(--text2)' }}>Progress</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent2)' }}>{course.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${course.progress}%` }} />
                  </div>
                </div>

                {course.totalHours > 0 && (
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                    ⏱️ {course.completedHours || 0} / {course.totalHours}h
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  {course.url && (
                    <a href={course.url} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center', fontSize: 13, padding: '8px' }}>
                      Open ↗
                    </a>
                  )}
                  <button className="btn btn-secondary" onClick={() => setProgressCourse(course)} style={{ flex: 1, justifyContent: 'center', fontSize: 13, padding: '8px' }}>
                    📊 Progress
                  </button>
                  <button className="btn btn-ghost" onClick={() => { setEditCourse(course); setShowModal(true); }} style={{ padding: '8px 10px', fontSize: 15 }}>✏️</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(course._id)} style={{ padding: '8px 10px', fontSize: 15 }}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <CourseModal course={editCourse} onClose={() => { setShowModal(false); setEditCourse(null); }} onSave={handleSave} />
      )}
      {progressCourse && (
        <ProgressModal course={progressCourse} onClose={() => setProgressCourse(null)} onUpdate={handleProgressUpdate} />
      )}
    </div>
  );
};

export default Courses;
