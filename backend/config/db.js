const { Pool } = require('pg');

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false,
      }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || '',
        database: process.env.PGDATABASE || 'routinex',
      }
);

const initDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT '',
      badges JSONB NOT NULL DEFAULT '[]'::jsonb,
      streak INTEGER NOT NULL DEFAULT 0,
      last_active TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT 'Other',
      thumbnail TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'General',
      status TEXT NOT NULL DEFAULT 'not-started',
      progress INTEGER NOT NULL DEFAULT 0,
      total_hours REAL NOT NULL DEFAULT 0,
      completed_hours REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT courses_platform_check CHECK (platform IN ('YouTube', 'Udemy', 'Coursera', 'Other')),
      CONSTRAINT courses_status_check CHECK (status IN ('not-started', 'in-progress', 'completed')),
      CONSTRAINT courses_progress_check CHECK (progress >= 0 AND progress <= 100)
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS planner_tasks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      date TIMESTAMPTZ NOT NULL,
      start_time TEXT NOT NULL DEFAULT '',
      end_time TEXT NOT NULL DEFAULT '',
      duration INTEGER NOT NULL DEFAULT 60,
      course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL,
      type TEXT NOT NULL DEFAULT 'study',
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      priority TEXT NOT NULL DEFAULT 'medium',
      repeat TEXT NOT NULL DEFAULT 'none',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT planner_type_check CHECK (type IN ('study', 'practice', 'revision', 'break', 'other')),
      CONSTRAINT planner_priority_check CHECK (priority IN ('low', 'medium', 'high')),
      CONSTRAINT planner_repeat_check CHECK (repeat IN ('none', 'daily', 'weekly'))
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT 'General inquiry',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

module.exports = { pool, initDb };
