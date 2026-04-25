const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const { initDb } = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/planner', require('./routes/planner'));
app.use('/api/progress', require('./routes/progress'));

// Health check
app.get('/', (req, res) => res.json({ message: 'RoutineX API is running 🚀' }));

initDb()
  .then(() => {
    console.log('✅ PostgreSQL Connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error('❌ PostgreSQL connection error:', err);
    process.exit(1);
  });
