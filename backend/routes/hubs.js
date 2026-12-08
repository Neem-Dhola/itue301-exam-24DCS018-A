const router = require('express').Router();
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const cache = new NodeCache({ stdTTL: 60 });
const KEY = 'hubs:all';

router.get('/', async (req, res) => {
  const cached = cache.get(KEY);
  if (cached) return res.set('X-Cache', 'HIT').json(cached);
  const body = { success: true, hubs: await Hub.find().lean() };
  cache.set(KEY, body);
  res.set('X-Cache', 'MISS').json(body);
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del(KEY);
  res.json({ success: true, hub });
});
module.exports = router;
