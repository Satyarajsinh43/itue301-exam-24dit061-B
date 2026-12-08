require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const DOCTORS_SEED = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Iyer',
    specialization: 'Pediatrics',
    consultationFee: 350,
    isAvailable: false,
  },
  {
    name: 'Dr. Vikram Desai',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: true,
  },
];

async function seed() {
  await connectDB();

  await Doctor.deleteMany({});
  const insertedDoctors = await Doctor.insertMany(DOCTORS_SEED);
  console.log(`Seeded ${insertedDoctors.length} doctors.`);

  const hashedPassword = await bcrypt.hash('Password@123', 10);

  // Seed a doctor account directly in MongoDB (register endpoint always creates patients)
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.in' },
    {
      name: 'Dr. Ananya Sharma',
      email: 'doctor@medislot.in',
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Seed a sample patient account for quick testing
  await User.findOneAndUpdate(
    { email: 'patient@medislot.in' },
    {
      name: 'Aarav Mehta',
      email: 'patient@medislot.in',
      password: hashedPassword,
      phone: '9123456789',
      role: 'patient',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log('Seeded doctor (doctor@medislot.in) and patient (patient@medislot.in) accounts.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
