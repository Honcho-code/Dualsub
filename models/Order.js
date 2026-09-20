import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  platform:       { type: mongoose.Schema.Types.ObjectId, ref: 'Platform', required: true },
  durationMonths: { type: Number, required: true, min: 1, max: 12 },
  startDate:      { type: Date, default: Date.now },
  expiresAt:      { type: Date, required: true },
  pricePerMonth:  { type: Number, required: true },
  totalAmount:    { type: Number, required: true },
  discount:       { type: Number, default: 0 },
  // Platform-specific details collected during checkout
  platformDetails: { type: Map, of: String, default: {} },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled'],
    default: 'active',
  },
  cancelledAt:   { type: Date },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentRef:    { type: String },
}, { timestamps: true });

orderSchema.index({ user: 1, status: 1 });
orderSchema.index({ platform: 1, status: 1 });
orderSchema.index({ expiresAt: 1 });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
