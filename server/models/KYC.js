const mongoose = require('mongoose');

const KYCSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: [true, 'Please provide full legal name']
  },
  licenseNumber: {
    type: String,
    required: [true, 'Please provide driving license number'],
    trim: true,
    uppercase: true
  },
  licenseExpiry: {
    type: String,
    default: '2030-12-31'
  },
  idType: {
    type: String,
    enum: ['Aadhaar Card', 'Passport', 'Voter ID', 'Pan Card'],
    default: 'Aadhaar Card'
  },
  idNumber: {
    type: String,
    required: [true, 'Please provide ID number'],
    trim: true
  },
  licenseDocUrl: {
    type: String,
    default: ''
  },
  idDocUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Not Submitted', 'Pending Verification', 'Verified', 'Rejected'],
    default: 'Pending Verification'
  },
  adminRemarks: {
    type: String,
    default: ''
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('KYC', KYCSchema);
