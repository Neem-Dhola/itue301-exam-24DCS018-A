const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {}; // role is ignored
  if (typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ success: false, message: 'Password needs at least 6 characters' });
  const user = await Customer.create({
    name, email, phone, role: 'customer', password: await bcrypt.hash(password, 10)
  });
  res.status(201).json({ success: true,
    customer: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string')
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  const user = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ success: false, message: 'Wrong email or password' });
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, role: user.role,
    customer: { id: user._id, name: user.name, email: user.email } });
});
module.exports = router;
