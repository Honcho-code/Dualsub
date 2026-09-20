// ...existing code...
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Platform from '../models/Platform.js';
import { PLATFORM_SEED } from './platformData.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dualsub';

// Ensure User model (keep simple schema here)
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, lowercase: true },
  password: String,
  role: { type: String, default: 'user' }
}, { timestamps: true });
const User = mongoose.models.User || mongoose.model('User', userSchema);

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Ensure the canonical Platform model/schema is used
  // If a conflicting Platform model was previously registered, delete it and re-import the canonical one
  if (mongoose.models.Platform) {
    // quick sanity check: if requiredFields looks like an array of strings, replace the model
    const rf = mongoose.models.Platform.schema?.obj?.requiredFields;
    if (Array.isArray(rf) && (typeof rf[0] === 'string' || (rf.length === 0 && mongoose.models.Platform.schema.path('requiredFields')?.instance === 'Array' && mongoose.models.Platform.schema.path('requiredFields').caster?.instance === 'String'))) {
      delete mongoose.models.Platform;
      // re-import canonical model file to register correct schema
      await import('../models/Platform.js');
    }
  }

  const PlatformModel = mongoose.models.Platform || Platform;

  await PlatformModel.deleteMany({});
  await PlatformModel.insertMany(PLATFORM_SEED);
  console.log(`✅ Seeded ${PLATFORM_SEED.length} platforms`);

  const exists = await User.findOne({ email: 'admin@dualsub.ng' });
  if (!exists) {
    await User.create({
      name: 'Dual Sub Admin',
      email: 'admin@dualsub.ng',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin'
    });
    console.log('✅ Admin: admin@dualsub.ng / admin123');
  } else {
    console.log('ℹ️  Admin already exists');
  }

  process.exit(0);
};

export default seed;
seed();
// ...existing code... 