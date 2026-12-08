const router = require('express').Router();
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const fail = (res, code, message) => res.status(code).json({ success: false, message });

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) return fail(res, 400, 'Origin hub does not exist or is not operational');
  // charge is computed here; any client value is ignored
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
  const parcel = await Parcel.create({
    trackingId, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge
  });
  const customer = await Customer.findById(req.user.id);
  parcelEvents.emit('parcel-booked', {
    trackingId, destinationCity: parcel.destinationCity, email: customer?.email
  });
  res.status(201).json({ success: true, parcel });
});

router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 }).populate('originHubId', 'name city');
  res.json({ success: true, parcels });
});

router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  if (String(parcel.customerId) !== req.user.id) return fail(res, 403, 'You do not own this parcel');
  if (parcel.status !== 'booked') return fail(res, 400, 'Only booked parcels can be cancelled');
  // update only if the status has not changed since we read it
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel._id, status: 'booked' }, { status: 'cancelled' }, { new: true });
  if (!updated) return fail(res, 409, 'Parcel was updated by someone else');
  res.json({ success: true, parcel: updated });
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const { status } = req.body || {};
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  const current = FLOW.indexOf(parcel.status);
  if (current === -1 || FLOW.indexOf(status) !== current + 1)
    return fail(res, 400, `Cannot move from ${parcel.status} to ${status}`);
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel._id, status: parcel.status }, { status }, { new: true });
  if (!updated) return fail(res, 409, 'Parcel was updated by someone else');
  res.json({ success: true, parcel: updated });
});
module.exports = router;
