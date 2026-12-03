const bcrypt = require('bcryptjs');
const { connectDB, getStore, saveStore } = require('../config/db');
const { Repository } = require('./repository');
const { DEFAULT_RULES } = require('./pricingCalculator');

async function seedDatabase() {
  console.log('--- Starting RentMyRide Database Seeder ---');
  await connectDB();

  // Clear existing collections
  await Repository.clear('User');
  await Repository.clear('Vehicle');
  await Repository.clear('Booking');
  await Repository.clear('Payment');
  await Repository.clear('KYC');
  await Repository.clear('Review');
  await Repository.clear('Maintenance');
  await Repository.clear('Complaint');
  await Repository.clear('PricingSettings');

  // 1. Create Default Pricing Settings
  console.log('Seeding pricing rules...');
  await Repository.create('PricingSettings', {
    key: 'default_pricing',
    multipliers: {
      SUV: 1.25,
      Sedan: 1.10,
      'Luxury Car': 1.50,
      Hatchback: 1.00,
      Bike: 1.00,
      Scooter: 1.00,
      Other: 1.00
    },
    taxRatePercent: 18,
    securityDepositDefault: 1000,
    lateFeePerDay: 500,
    demandPricingEnabled: false,
    demandMultiplier: 1.15
  });

  // 2. Hash default passwords
  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('admin123', salt);
  const ownerPass = await bcrypt.hash('owner123', salt);
  const custPass = await bcrypt.hash('customer123', salt);

  // 3. Seed Users
  console.log('Seeding users...');
  const admin = await Repository.create('User', {
    name: 'Platform Admin',
    email: 'admin@rentmyride.com',
    phone: '+91 9876543210',
    password: adminPass,
    role: 'admin',
    kycStatus: 'Verified',
    status: 'active',
    city: 'Mumbai',
    address: 'HQ Tower, BKC'
  });

  const owner1 = await Repository.create('User', {
    name: 'Rajesh Motors Fleet',
    email: 'owner1@rentmyride.com',
    phone: '+91 9820011223',
    password: ownerPass,
    role: 'owner',
    kycStatus: 'Verified',
    status: 'active',
    city: 'Mumbai',
    address: 'Plot 42, Andheri West'
  });

  const owner2 = await Repository.create('User', {
    name: 'Apex Drive Rentals',
    email: 'owner2@rentmyride.com',
    phone: '+91 9833344556',
    password: ownerPass,
    role: 'owner',
    kycStatus: 'Verified',
    status: 'active',
    city: 'Pune',
    address: 'Koregaon Park Main Rd'
  });

  const cust1 = await Repository.create('User', {
    name: 'Rahul Sharma (Verified)',
    email: 'rahul@gmail.com',
    phone: '+91 9123456789',
    password: custPass,
    role: 'customer',
    kycStatus: 'Verified',
    status: 'active',
    city: 'Mumbai',
    address: '702, Sea Green Apts, Bandra'
  });

  const cust2 = await Repository.create('User', {
    name: 'Priya Patel (Pending KYC)',
    email: 'priya@gmail.com',
    phone: '+91 9876123450',
    password: custPass,
    role: 'customer',
    kycStatus: 'Pending Verification',
    status: 'active',
    city: 'Pune',
    address: 'Flat 12, Sunrise Residency'
  });

  const cust3 = await Repository.create('User', {
    name: 'Amit Verma (New / No KYC)',
    email: 'amit@gmail.com',
    phone: '+91 9988776655',
    password: custPass,
    role: 'customer',
    kycStatus: 'Not Submitted',
    status: 'active',
    city: 'Bangalore',
    address: '15th Cross, Indiranagar'
  });

  // 4. Seed KYC Records
  console.log('Seeding KYC submissions...');
  await Repository.create('KYC', {
    customerId: cust1._id,
    fullName: 'Rahul Sharma',
    licenseNumber: 'MH02-2018-0045921',
    licenseExpiry: '2032-05-15',
    idType: 'Aadhaar Card',
    idNumber: '9845-1234-5678',
    licenseDocUrl: 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&w=600&q=80',
    idDocUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
    status: 'Verified',
    adminRemarks: 'Official Driving License and Aadhaar document verified successfully.',
    verifiedAt: new Date().toISOString(),
    verifiedBy: admin._id
  });

  await Repository.create('KYC', {
    customerId: cust2._id,
    fullName: 'Priya Patel',
    licenseNumber: 'MH12-2021-0089123',
    licenseExpiry: '2035-10-20',
    idType: 'Passport',
    idNumber: 'P8923412',
    licenseDocUrl: 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&w=600&q=80',
    idDocUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
    status: 'Pending Verification',
    adminRemarks: '',
    verifiedAt: null
  });

  // 5. Seed Realistic Vehicles
  console.log('Seeding fleet vehicles...');
  const vehiclesData = [
    {
      vehicleId: 'VH-1001',
      name: 'Maruti Swift ZXi',
      brand: 'Maruti Suzuki',
      registrationNumber: 'MH 02 CP 4521',
      category: 'Hatchback',
      vehicleType: 'Car',
      description: 'Zippy, economical, and comfortable 5-seater hatchback ideal for urban traffic and weekend city getaways.',
      images: ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 1200,
      mileage: '22 km/l',
      fuelType: 'Petrol',
      transmission: 'Manual',
      seatingCapacity: 5,
      location: 'Andheri Hub, Mumbai',
      ownerId: owner1._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.8,
      totalRatingsCount: 14,
      features: ['Air Conditioner', 'Power Steering', 'Bluetooth Stereo', 'Dual Airbags', 'Fastag Enabled']
    },
    {
      vehicleId: 'VH-1002',
      name: 'Honda City ZX',
      brand: 'Honda',
      registrationNumber: 'MH 03 DZ 8890',
      category: 'Sedan',
      vehicleType: 'Car',
      description: 'Executive class sedan with plush leather upholstery, sunroof, and refined i-VTEC engine for smooth highway touring.',
      images: ['https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 2200,
      mileage: '17 km/l',
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seatingCapacity: 5,
      location: 'BKC Business Hub, Mumbai',
      ownerId: owner1._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.9,
      totalRatingsCount: 22,
      features: ['Electric Sunroof', 'Cruise Control', 'Apple CarPlay & Android Auto', 'Rear AC Vents', 'Reverse Camera']
    },
    {
      vehicleId: 'VH-1003',
      name: 'Hyundai Creta SX',
      brand: 'Hyundai',
      registrationNumber: 'MH 04 ER 3102',
      category: 'SUV',
      vehicleType: 'Car',
      description: 'India\'s favourite compact SUV featuring panoramic sunroof, spacious luggage boot, and commanding road presence.',
      images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 2600,
      mileage: '16 km/l',
      fuelType: 'Diesel',
      transmission: 'Manual',
      seatingCapacity: 5,
      location: 'Thane Central, Mumbai',
      ownerId: owner1._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.7,
      totalRatingsCount: 19,
      features: ['Panoramic Sunroof', 'Bose Sound System', 'Touchscreen Infotainment', 'Ventilated Seats', 'ESP']
    },
    {
      vehicleId: 'VH-1004',
      name: 'Toyota Innova Crysta',
      brand: 'Toyota',
      registrationNumber: 'MH 12 FA 9912',
      category: 'SUV',
      vehicleType: 'Car',
      description: 'The undisputed benchmark for family journeys and intercity road trips. 7-seater captain seats with unmatched reliability.',
      images: ['https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 3500,
      mileage: '13 km/l',
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seatingCapacity: 7,
      location: 'Koregaon Park, Pune',
      ownerId: owner2._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.9,
      totalRatingsCount: 31,
      features: ['7 Captain Seats', 'Rear Automatic Climate Control', '7 Airbags', 'Eco/Power Drive Modes', 'Massive Boot Space']
    },
    {
      vehicleId: 'VH-1005',
      name: 'Tata Nexon EV Max',
      brand: 'Tata',
      registrationNumber: 'MH 12 EV 1024',
      category: 'SUV',
      vehicleType: 'Car',
      description: 'Zero emission, high performance electric SUV with 400+ km certified range and lightning fast acceleration.',
      images: ['https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 2400,
      mileage: '437 km/charge',
      fuelType: 'Electric',
      transmission: 'Automatic',
      seatingCapacity: 5,
      location: 'Shivajinagar, Pune',
      ownerId: owner2._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.8,
      totalRatingsCount: 16,
      features: ['Fast Charging Compatible', 'Regenerative Braking', 'Wireless Charger', 'Air Purifier', 'Connected Car Tech']
    },
    {
      vehicleId: 'VH-1006',
      name: 'BMW 5 Series M Sport',
      brand: 'BMW',
      registrationNumber: 'MH 01 BM 0007',
      category: 'Luxury Car',
      vehicleType: 'Car',
      description: 'Ultimate driving luxury with TwinPower Turbo engine, gesture controls, Dakota leather, and Harman Kardon acoustics.',
      images: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 7500,
      mileage: '14 km/l',
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seatingCapacity: 5,
      location: 'Worli Sea Face, Mumbai',
      ownerId: owner1._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 5.0,
      totalRatingsCount: 18,
      features: ['Harman Kardon Audio', 'BMW Live Cockpit Professional', 'Soft-Close Doors', 'Ambient Lighting 64 Colors']
    },
    {
      vehicleId: 'VH-1007',
      name: 'Honda Activa 6G',
      brand: 'Honda',
      registrationNumber: 'MH 02 SC 1120',
      category: 'Scooter',
      vehicleType: 'Two-Wheeler',
      description: 'Reliable, fuel-efficient, and effortless two-wheeler perfect for daily errand runs and congested traffic navigation.',
      images: ['https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 450,
      mileage: '55 km/l',
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seatingCapacity: 2,
      location: 'Dadar Station Hub, Mumbai',
      ownerId: owner1._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.6,
      totalRatingsCount: 42,
      features: ['Telescopic Suspension', 'Combi-Brake System', 'External Fuel Fill', 'Underseat Storage Box']
    },
    {
      vehicleId: 'VH-1008',
      name: 'Royal Enfield Classic 350',
      brand: 'Royal Enfield',
      registrationNumber: 'MH 14 RE 3500',
      category: 'Bike',
      vehicleType: 'Two-Wheeler',
      description: 'The iconic thump and retro cruiser character. Designed for memorable highway rides and scenic weekend tours.',
      images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 950,
      mileage: '37 km/l',
      fuelType: 'Petrol',
      transmission: 'Manual',
      seatingCapacity: 2,
      location: 'Baner Main Road, Pune',
      ownerId: owner2._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.9,
      totalRatingsCount: 38,
      features: ['Dual Channel ABS', 'Tripper Navigation', 'Signature Chrome Exhaust', 'Luggage Carrier Rack']
    },
    {
      vehicleId: 'VH-1009',
      name: 'KTM Duke 390',
      brand: 'KTM',
      registrationNumber: 'MH 12 KT 3900',
      category: 'Bike',
      vehicleType: 'Two-Wheeler',
      description: '43 horsepower corner rocket equipped with WP Apex suspension, cornering ABS, and quickshifter for pure motorcycling thrill.',
      images: ['https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80'],
      dailyRate: 1400,
      mileage: '28 km/l',
      fuelType: 'Petrol',
      transmission: 'Manual',
      seatingCapacity: 2,
      location: 'Viman Nagar, Pune',
      ownerId: owner2._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: 'Approved',
      rating: 4.8,
      totalRatingsCount: 25,
      features: ['TFT Display with Bluetooth', 'Ride-by-Wire Throttle', 'Supermoto ABS Mode', 'Quickshifter+']
    }
  ];

  const vehicles = [];
  for (const vData of vehiclesData) {
    const v = await Repository.create('Vehicle', vData);
    vehicles.push(v);
  }

  // 6. Seed Sample Bookings & Payments
  console.log('Seeding sample bookings and simulated transactions...');
  const sampleBooking1 = await Repository.create('Booking', {
    bookingId: 'BK-10001',
    customerId: cust1._id,
    vehicleId: vehicles[0]._id, // Swift
    ownerId: owner1._id,
    pickupDate: '2026-11-10T10:00:00.000Z',
    returnDate: '2026-11-13T10:00:00.000Z',
    actualReturnDate: '2026-11-13T11:00:00.000Z',
    rentalDays: 3,
    baseDailyRate: 1200,
    categoryMultiplier: 1.0,
    optimizedDailyRate: 1200,
    baseRentalAmount: 3600,
    taxAmount: 648,
    securityDeposit: 1000,
    lateFee: 0,
    totalAmount: 5248,
    paymentStatus: 'Paid',
    bookingStatus: 'Completed',
    pickupLocation: 'Andheri Hub, Mumbai',
    customerNotes: 'Great driving experience'
  });

  await Repository.create('Payment', {
    paymentId: 'PAY-10001',
    transactionId: 'TXN-98421098AB',
    bookingId: sampleBooking1._id,
    customerId: cust1._id,
    amount: 5248,
    currency: 'INR',
    paymentMethod: 'Card (Simulation)',
    status: 'Paid',
    paidAt: '2026-11-10T09:30:00.000Z',
    receiptUrl: '/api/payments/receipt/PAY-10001'
  });

  // Seed sample review
  await Repository.create('Review', {
    vehicleId: vehicles[0]._id,
    customerId: cust1._id,
    bookingId: sampleBooking1._id,
    rating: 5,
    comment: 'Maruti Swift was clean, well-fueled, and handed over smoothly. Great mileage on the highway!',
    userName: cust1.name
  });

  const sampleBooking2 = await Repository.create('Booking', {
    bookingId: 'BK-10002',
    customerId: cust1._id,
    vehicleId: vehicles[2]._id, // Creta (SUV)
    ownerId: owner1._id,
    pickupDate: '2026-11-15T09:00:00.000Z',
    returnDate: '2026-11-18T09:00:00.000Z',
    actualReturnDate: '2026-11-18T09:30:00.000Z',
    rentalDays: 3,
    baseDailyRate: 2600,
    categoryMultiplier: 1.25, // SUV multiplier
    optimizedDailyRate: 3250,
    baseRentalAmount: 9750,
    taxAmount: 1755,
    securityDeposit: 2000,
    lateFee: 0,
    totalAmount: 13505,
    paymentStatus: 'Paid',
    bookingStatus: 'Completed',
    pickupLocation: 'Thane Central, Mumbai',
    customerNotes: 'Family trip to Lonavala'
  });

  await Repository.create('Payment', {
    paymentId: 'PAY-10002',
    transactionId: 'TXN-31849204CD',
    bookingId: sampleBooking2._id,
    customerId: cust1._id,
    amount: 13505,
    currency: 'INR',
    paymentMethod: 'UPI (Simulation)',
    status: 'Paid',
    paidAt: '2026-11-15T08:45:00.000Z',
    receiptUrl: '/api/payments/receipt/PAY-10002'
  });

  // 7. Seed Active / Upcoming Booking for date overlap demonstration
  const sampleBooking3 = await Repository.create('Booking', {
    bookingId: 'BK-10003',
    customerId: cust1._id,
    vehicleId: vehicles[1]._id, // Honda City
    ownerId: owner1._id,
    pickupDate: '2026-12-10T10:00:00.000Z',
    returnDate: '2026-12-13T10:00:00.000Z',
    actualReturnDate: null,
    rentalDays: 3,
    baseDailyRate: 2200,
    categoryMultiplier: 1.10, // Sedan multiplier
    optimizedDailyRate: 2420,
    baseRentalAmount: 7260,
    taxAmount: 1307,
    securityDeposit: 1000,
    lateFee: 0,
    totalAmount: 9567,
    paymentStatus: 'Paid',
    bookingStatus: 'Confirmed',
    pickupLocation: 'BKC Business Hub, Mumbai',
    customerNotes: 'Conference travel in BKC'
  });

  await Repository.create('Payment', {
    paymentId: 'PAY-10003',
    transactionId: 'TXN-66129841EF',
    bookingId: sampleBooking3._id,
    customerId: cust1._id,
    amount: 9567,
    currency: 'INR',
    paymentMethod: 'Card (Simulation)',
    status: 'Paid',
    paidAt: '2026-11-20T14:10:00.000Z',
    receiptUrl: '/api/payments/receipt/PAY-10003'
  });

  // 8. Seed sample maintenance record
  await Repository.create('Maintenance', {
    vehicleId: vehicles[3]._id, // Innova Crysta
    ownerId: owner2._id,
    title: '50,000 KM Scheduled Brake & Oil Overhaul',
    description: 'Replaced front synthetic brake pads and completed 5W-30 engine oil refill.',
    cost: 4800,
    startDate: '2026-11-01T10:00:00.000Z',
    endDate: '2026-11-02T16:00:00.000Z',
    status: 'Completed',
    serviceType: 'Periodic Service'
  });

  console.log('✓ Seeder Finished! Successfully populated users, fleet, KYC, bookings, payments, and pricing.');
  console.log('\n--- DEMO ACCOUNTS CREATED ---');
  console.log('1. Admin:    admin@rentmyride.com    / admin123');
  console.log('2. Owner 1:  owner1@rentmyride.com   / owner123 (Mumbai Fleet)');
  console.log('3. Owner 2:  owner2@rentmyride.com   / owner123 (Pune Fleet)');
  console.log('4. Customer (Verified):   rahul@gmail.com / customer123');
  console.log('5. Customer (Pending KYC): priya@gmail.com / customer123');
  console.log('6. Customer (No KYC):      amit@gmail.com  / customer123');
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0)).catch(err => {
    console.error('Seeder failed:', err);
    process.exit(1);
  });
}

module.exports = seedDatabase;
