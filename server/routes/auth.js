const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
     try {
       const { name, email, password, role } = req.body;
       const safeRole = role === 'recruiter' ? 'recruiter' : 'candidate';
   
       const user = new User({ name, email, password, role: safeRole });
       await user.save();
   
       res.status(201).json({
         id: user._id,
         name: user.name,
         email: user.email,
         role: user.role,
       });
     } catch (err) {
       if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
       res.status(400).json({ message: err.message });
     }
   });
router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ message: 'Email and password are required' });
      }
  
      const user = await User.findOne({ email }).select('+password');
      if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
  
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.json({ token });
    } catch (err) {
      res.status(500).json({ message: 'Something went wrong' });
    }
  });
router.get('/me', auth, async (req, res) => { 
      try {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
    } catch (err) {
      res.status(500).json({ message: 'Something went wrong' });
    }
  });
  // Update my profile (whitelisted fields only)
router.put('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const allowed = ['name', 'phone', 'headline', 'skills', 'experienceYears'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role,
               phone: user.phone, headline: user.headline, skills: user.skills, experienceYears: user.experienceYears });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Change password
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      
      return res.status(400).json({ message: 'Both passwords are required' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(401).json({ message: 'Current password is wrong' });
    }

    
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;