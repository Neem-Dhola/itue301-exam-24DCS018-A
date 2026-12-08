const { Schema, model } = require('mongoose');
const schema = new Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true, match: [/^\d{6}$/, 'Pincode must be 6 digits'] },
  isOperational: { type: Boolean, default: true }
}, { timestamps: true, collection: 'Hub' });
module.exports = model('Hub', schema);
