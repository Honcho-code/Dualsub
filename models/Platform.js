import mongoose from 'mongoose';

const requiredFieldSchema = new mongoose.Schema({
  key:         { type: String, required: true },
  label:       { type: String, required: true },
  placeholder: { type: String },
  type:        { type: String, default: 'text' },
  hint:        { type: String },
}, { _id: false });

const platformSchema = new mongoose.Schema({
  slug:           { type: String, required: true, unique: true },
  name:           { type: String, required: true },
  description:    { type: String, required: true },
  category:       { type: String, enum: ['video', 'music'], required: true },
  color:          { type: String, required: true },
  logo:           { type: String, required: true },
  familyPlanCost: { type: Number, required: true },
  totalSlots:     { type: Number, required: true },
  pricePerUser:   { type: Number, required: true },
  retailPrice:    { type: Number, required: true },
  features:       [{ type: String }],
  requiredFields: [requiredFieldSchema],
  popular:        { type: Boolean, default: false },
  isActive:       { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Platform || mongoose.model('Platform', platformSchema);
