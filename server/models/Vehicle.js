const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    unique: true,
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide vehicle name'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Please provide vehicle brand'],
    trim: true
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please provide registration number'],
    unique: true,
    trim: true,
    uppercase: true
  },
  category: {
    type: String,
    enum: ['Hatchback', 'Sedan', 'SUV', 'Luxury Car', 'Bike', 'Scooter'],
    required: true
  },
  vehicleType: {
    type: String,
    enum: ['Car', 'Two-Wheeler'],
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  images: [{
    type: String
  }],
  dailyRate: {
    type: Number,
    required: [true, 'Please provide base daily rental price'],
    min: [0, 'Daily rate cannot be negative']
  },
  mileage: {
    type: String,
    default: '18 km/l'
  },
  fuelType: {
    type: String,
    enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'],
    default: 'Petrol'
  },
  transmission: {
    type: String,
    enum: ['Manual', 'Automatic'],
    default: 'Manual'
  },
  seatingCapacity: {
    type: Number,
    default: 5
  },
  location: {
    type: String,
    default: 'Mumbai'
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  availabilityStatus: {
    type: String,
    enum: ['Available', 'Rented', 'Under Maintenance', 'Inactive'],
    default: 'Available'
  },
  maintenanceStatus: {
    type: String,
    enum: ['Normal', 'Needs Service', 'In Service'],
    default: 'Normal'
  },
  approvalStatus: {
    type: String,
    enum: ['Pending Approval', 'Approved', 'Rejected'],
    default: 'Approved' // Seeded are approved, user added can be pending
  },
  rating: {
    type: Number,
    default: 4.8
  },
  totalRatingsCount: {
    type: Number,
    default: 1
  },
  features: [{
    type: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Vehicle', VehicleSchema);
