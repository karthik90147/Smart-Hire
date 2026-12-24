require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const app = express();
app.set('trust proxy', 1);   // needed on Render, which sits behind a proxy

app.use(helmet());                                             // safe HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));                     // reject huge JSON bodies

const isProd = process.env.NODE_ENV === 'production';


const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: isProd ? 300 : 5000 });

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: isProd ? 20 : 1000 }); // 3 only while testing
app.use('/api', limiter);
app.use('/api/auth', authLimiter);
app.get('/', (req, res) => {
  res.json({ message: 'Hello World!' });
});

app.get('/api/health', (req, res) => {
  const database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ status: 'ok', database });
});

app.get('/api/about', (req, res) => {
  res.json({ project: 'AI SmartHire', author: 'Karthik' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/resumes', require('./routes/resumes'));
app.use('/api/analyses', require('./routes/analyses'));
app.use('/api/interviews', require('./routes/interviews'));
app.use('/api/analytics', require('./routes/analytics'));
app.listen(5000, () => console.log('Server running on port 5000'));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body too large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  res.status(500).json({ message: 'Something went wrong' });
});
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(5000, () => console.log('Server running on port 5000'));
  })
  .catch((err) => {
    console.error(`MongoDB connection failed: ${err.message}`);
    process.exit(1);
  });