const { rateLimit } = require('express-rate-limit');

// Limits AI-calling routes per logged-in user, not per IP. Must come AFTER `auth` in the route.
module.exports = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: process.env.NODE_ENV === 'production' ? 30 : 1000,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});