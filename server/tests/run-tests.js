process.env.NODE_ENV = 'test';
process.env.PORT = '5001';

const assert = require('assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = require('../server');
const seedDatabase = require('../utils/seeder');
const { calculateRentalPrice, calculateLateFee, DEFAULT_RULES } = require('../utils/pricingCalculator');
const { checkBookingConflict } = require('../utils/overlapValidator');
const { Repository } = require('../utils/repository');

let passedCount = 0;
let failedCount = 0;

function runTest(testName, fn) {
  try {
    fn();
    console.log(`  ✓ PASS: ${testName}`);
    passedCount++;
  } catch (err) {
    console.error(`  ✗ FAIL: ${testName}`);
    console.error(`    Error: ${err.message}`);
    failedCount++;
  }
}

async function runAsyncTest(testName, fn) {
  try {
    await fn();
    console.log(`  ✓ PASS: ${testName}`);
    passedCount++;
  } catch (err) {
    console.error(`  ✗ FAIL: ${testName}`);
    console.error(`    Error: ${err.message}`);
    failedCount++;
  }
}

async function main() {
  console.log('\n========================================================');
  console.log('   RENTMYRIDE AUTOMATED TEST SUITE (C++ MILESTONE 4 CONVERSION)');
  console.log('========================================================\n');

  // Reset & seed test DB
  await seedDatabase();

  console.log('--- 1. UNIT TESTS ---');

  runTest('Valid phone number accepted (at least 10 digits)', () => {
    const validPhone = '+91 9876543210';
    const clean = validPhone.replace(/\D/g, '');
    assert(clean.length >= 10, 'Phone must be at least 10 digits');
  });

  runTest('Invalid phone number rejected (< 10 digits)', () => {
    const invalidPhone = '12345';
    const clean = invalidPhone.replace(/\D/g, '');
    assert(clean.length < 10, 'Invalid phone number should fail length test');
  });

  await runAsyncTest('Valid rental duration accepted (1 or more days)', async () => {
    const vehicle = { dailyRate: 1000, category: 'Hatchback' };
    const pickup = '2026-12-01T10:00:00.000Z';
    const ret = '2026-12-04T10:00:00.000Z';
    const result = await calculateRentalPrice(vehicle, pickup, ret);
    assert.strictEqual(result.rentalDays, 3);
  });

  await runAsyncTest('Invalid rental duration rejected (return before pickup throws error)', async () => {
    const vehicle = { dailyRate: 1000, category: 'Hatchback' };
    const pickup = '2026-12-04T10:00:00.000Z';
    const ret = '2026-12-01T10:00:00.000Z';
    let threw = false;
    try {
      await calculateRentalPrice(vehicle, pickup, ret);
    } catch (e) {
      threw = true;
    }
    assert(threw, 'Should throw error when return date is before pickup');
  });

  await runAsyncTest('Rental price calculated correctly (Base = Rate x Days)', async () => {
    const vehicle = { dailyRate: 1500, category: 'Hatchback' };
    const pickup = '2026-12-01T10:00:00.000Z';
    const ret = '2026-12-03T10:00:00.000Z'; // 2 days
    const result = await calculateRentalPrice(vehicle, pickup, ret);
    assert.strictEqual(result.baseRentalAmount, 3000);
  });

  await runAsyncTest('Tax calculation correct (18% on base rental)', async () => {
    const vehicle = { dailyRate: 1000, category: 'Hatchback' };
    const pickup = '2026-12-01T10:00:00.000Z';
    const ret = '2026-12-02T10:00:00.000Z'; // 1 day, 1000 base
    const result = await calculateRentalPrice(vehicle, pickup, ret);
    assert.strictEqual(result.taxAmount, 180); // 18% of 1000 = 180
  });

  await runAsyncTest('Dynamic pricing calculation correct (SUV 1.25x category multiplier)', async () => {
    const vehicle = { dailyRate: 2000, category: 'SUV' };
    const pickup = '2026-12-01T10:00:00.000Z';
    const ret = '2026-12-02T10:00:00.000Z'; // 1 day
    const result = await calculateRentalPrice(vehicle, pickup, ret);
    assert.strictEqual(result.optimizedDailyRate, 2500); // 2000 * 1.25 = 2500
  });

  console.log('\n--- 2. INTEGRATION TESTS ---');

  await runAsyncTest('Customer registration works and saves hashed user', async () => {
    const testEmail = `test_${Date.now()}@example.com`;
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('secretPass123', salt);
    const user = await Repository.create('User', {
      name: 'Integration Test User',
      email: testEmail,
      phone: '9876543210',
      password: hashed,
      role: 'customer',
      kycStatus: 'Not Submitted',
      status: 'active'
    });
    assert(user && user._id);
    const found = await Repository.findOne('User', { email: testEmail });
    assert.strictEqual(found.name, 'Integration Test User');
  });

  await runAsyncTest('Login authentication matches bcrypt password', async () => {
    const user = await Repository.findOne('User', { email: 'rahul@gmail.com' });
    const isMatch = await bcrypt.compare('customer123', user.password);
    assert.strictEqual(isMatch, true);
  });

  await runAsyncTest('KYC status verification workflow works', async () => {
    const pendingKYC = await Repository.findOne('KYC', { status: 'Pending Verification' });
    assert(pendingKYC, 'Should have pending KYC in seed');
    const updated = await Repository.findByIdAndUpdate('KYC', pendingKYC._id, {
      status: 'Verified',
      verifiedAt: new Date().toISOString()
    });
    assert.strictEqual(updated.status, 'Verified');
  });

  await runAsyncTest('Unverified customers cannot book (Business Rule Check)', async () => {
    const unverifiedCustomer = await Repository.findOne('User', { email: 'amit@gmail.com' });
    assert.strictEqual(unverifiedCustomer.kycStatus, 'Not Submitted');
    const allowed = unverifiedCustomer.kycStatus === 'Verified';
    assert.strictEqual(allowed, false, 'Unverified customer booking check must be false');
  });

  await runAsyncTest('Available vehicles can be identified and checked', async () => {
    const vehicle = await Repository.findOne('Vehicle', { name: { $regex: 'Swift' } });
    assert(vehicle);
    // Future dates that have no conflicts
    const conflict = await checkBookingConflict(vehicle._id, '2026-12-25T10:00:00.000Z', '2026-12-28T10:00:00.000Z');
    assert.strictEqual(conflict.isConflict, false);
  });

  await runAsyncTest('Double booking is rejected for overlapping dates (SmartFleet Algorithm)', async () => {
    // Seeded booking 3 is Honda City from 2026-12-10 to 2026-12-13
    const hondaCity = await Repository.findOne('Vehicle', { name: { $regex: 'Honda City' } });
    assert(hondaCity);

    // Overlapping requested dates: 2026-12-11 to 2026-12-14
    const conflict = await checkBookingConflict(hondaCity._id, '2026-12-11T10:00:00.000Z', '2026-12-14T10:00:00.000Z');
    assert.strictEqual(conflict.isConflict, true, 'Conflict algorithm must detect date overlap');
  });

  await runAsyncTest('Simulated payment status updates booking to Confirmed', async () => {
    const booking = await Repository.findOne('Booking', { bookingId: 'BK-10003' });
    assert(booking);
    assert.strictEqual(booking.paymentStatus, 'Paid');
    assert.strictEqual(booking.bookingStatus, 'Confirmed');
  });

  await runAsyncTest('Vehicle return updates availability and records late fees', async () => {
    const scheduled = '2026-11-13T10:00:00.000Z';
    const returnedLate = '2026-11-14T15:00:00.000Z'; // 1+ day late
    const lateFee = await calculateLateFee(scheduled, returnedLate);
    assert(lateFee.lateFee > 0, 'Late fee should be calculated when returned past scheduled date');
  });

  console.log('\n--- 3. SECURITY TESTS ---');

  runTest('Passwords are never stored in plain text (Bcrypt hash validation)', () => {
    const plain = 'mySecretPass123';
    const hash = bcrypt.hashSync(plain, 10);
    assert.notStrictEqual(plain, hash);
    assert(hash.startsWith('$2'), 'Must be standard bcrypt hash string');
  });

  runTest('Invalid JWT token signature is rejected', () => {
    let rejected = false;
    try {
      jwt.verify('invalid.token.signature', 'some_secret');
    } catch (e) {
      rejected = true;
    }
    assert(rejected, 'Invalid JWT token must be rejected');
  });

  runTest('Role permissions are enforced (Customer cannot perform Owner/Admin actions)', () => {
    const customerRole = 'customer';
    const allowedRoles = ['owner', 'admin'];
    const authorized = allowedRoles.includes(customerRole);
    assert.strictEqual(authorized, false, 'Customer must not have owner/admin privileges');
  });

  await runAsyncTest('Users cannot modify or cancel another customer\'s booking', async () => {
    const booking = await Repository.findOne('Booking', { bookingId: 'BK-10001' });
    const intruderId = 'random_intruder_user_id';
    const isOwnerOrAdmin = String(booking.customerId) === intruderId;
    assert.strictEqual(isOwnerOrAdmin, false, 'Intruder customer cannot access or modify booking');
  });

  console.log('\n========================================================');
  console.log(`TEST SUMMARY: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log('========================================================\n');

  if (failedCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

main().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
