const { Repository } = require('./repository');

/**
 * Validates whether a vehicle has an overlapping booking for the requested date range.
 * Conflict condition: existingPickup < requestedReturn AND existingReturn > requestedPickup
 * Applies to active, confirmed, or pending bookings (cancelled or rejected bookings are excluded).
 * 
 * @param {string} vehicleId - ID of vehicle to check
 * @param {Date|string} requestedPickup - Start of requested rental
 * @param {Date|string} requestedReturn - End of requested rental
 * @param {string|null} excludeBookingId - Optional booking ID to exclude (e.g. for booking updates)
 * @returns {Promise<{ isConflict: boolean, conflictingBooking: object|null }>}
 */
async function checkBookingConflict(vehicleId, requestedPickup, requestedReturn, excludeBookingId = null) {
  const reqStart = new Date(requestedPickup).getTime();
  const reqEnd = new Date(requestedReturn).getTime();

  if (isNaN(reqStart) || isNaN(reqEnd)) {
    throw new Error('Invalid dates provided for conflict verification.');
  }

  if (reqStart >= reqEnd) {
    throw new Error('Return date must be strictly after pickup date.');
  }

  // Find all bookings for this vehicle that are not Cancelled or Rejected
  const existingBookings = await Repository.find('Booking', {
    vehicleId: String(vehicleId),
    bookingStatus: { $nin: ['Cancelled', 'Rejected'] }
  });

  for (const booking of existingBookings) {
    if (excludeBookingId && String(booking._id) === String(excludeBookingId)) {
      continue;
    }

    const existStart = new Date(booking.pickupDate).getTime();
    const existEnd = new Date(booking.returnDate).getTime();

    // Check conflict: existingPickup < requestedReturn AND existingReturn > requestedPickup
    if (existStart < reqEnd && existEnd > reqStart) {
      return {
        isConflict: true,
        conflictingBooking: {
          bookingId: booking.bookingId,
          pickupDate: booking.pickupDate,
          returnDate: booking.returnDate,
          status: booking.bookingStatus
        }
      };
    }
  }

  return {
    isConflict: false,
    conflictingBooking: null
  };
}

module.exports = {
  checkBookingConflict
};
