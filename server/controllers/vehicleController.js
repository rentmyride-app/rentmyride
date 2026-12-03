const { Repository, generateId } = require('../utils/repository');
const { checkBookingConflict } = require('../utils/overlapValidator');
const { calculateRentalPrice } = require('../utils/pricingCalculator');

// @desc    Get all vehicles with filters (public gets approved vehicles)
// @route   GET /api/vehicles
// @access  Public
exports.getVehicles = async (req, res) => {
  try {
    const {
      category,
      vehicleType,
      fuelType,
      transmission,
      minPrice,
      maxPrice,
      search,
      availabilityStatus,
      location
    } = req.query;

    const query = {
      approvalStatus: 'Approved'
    };

    if (category) query.category = category;
    if (vehicleType) query.vehicleType = vehicleType;
    if (fuelType) query.fuelType = fuelType;
    if (transmission) query.transmission = transmission;
    if (availabilityStatus) query.availabilityStatus = availabilityStatus;
    if (location) query.location = { $regex: location, $options: 'i' };

    let vehicles = await Repository.find('Vehicle', query);

    // Apply text search on name, brand, model
    if (search) {
      const s = search.toLowerCase();
      vehicles = vehicles.filter(v =>
        (v.name && v.name.toLowerCase().includes(s)) ||
        (v.brand && v.brand.toLowerCase().includes(s)) ||
        (v.category && v.category.toLowerCase().includes(s))
      );
    }

    // Apply price filtering
    if (minPrice) {
      vehicles = vehicles.filter(v => Number(v.dailyRate) >= Number(minPrice));
    }
    if (maxPrice) {
      vehicles = vehicles.filter(v => Number(v.dailyRate) <= Number(maxPrice));
    }

    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single vehicle details
// @route   GET /api/vehicles/:id
// @access  Public
exports.getVehicle = async (req, res) => {
  try {
    const vehicle = await Repository.findById('Vehicle', req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    // Fetch vehicle reviews
    const reviews = await Repository.find('Review', { vehicleId: String(vehicle._id) });

    res.status(200).json({
      success: true,
      data: vehicle,
      reviews
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Check vehicle availability for requested dates
// @route   GET /api/vehicles/:id/availability
// @access  Public
exports.checkAvailability = async (req, res) => {
  try {
    const { pickupDate, returnDate } = req.query;
    if (!pickupDate || !returnDate) {
      return res.status(400).json({ success: false, message: 'Both pickupDate and returnDate are required.' });
    }

    const vehicle = await Repository.findById('Vehicle', req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (vehicle.availabilityStatus === 'Under Maintenance') {
      return res.status(200).json({
        success: true,
        available: false,
        reason: 'This vehicle is currently under maintenance and cannot be booked.'
      });
    }

    if (vehicle.availabilityStatus === 'Inactive') {
      return res.status(200).json({
        success: true,
        available: false,
        reason: 'This vehicle listing is currently inactive.'
      });
    }

    const conflictResult = await checkBookingConflict(vehicle._id, pickupDate, returnDate);

    if (conflictResult.isConflict) {
      return res.status(200).json({
        success: true,
        available: false,
        reason: 'The selected dates conflict with an existing reservation for this vehicle.',
        conflictingBooking: conflictResult.conflictingBooking
      });
    }

    res.status(200).json({
      success: true,
      available: true,
      message: 'Vehicle is available for the selected dates.'
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Calculate live dynamic rental price breakdown
// @route   GET /api/vehicles/:id/calculate-price
// @access  Public
exports.calculatePrice = async (req, res) => {
  try {
    const { pickupDate, returnDate } = req.query;
    if (!pickupDate || !returnDate) {
      return res.status(400).json({ success: false, message: 'Please provide both pickupDate and returnDate.' });
    }

    const vehicle = await Repository.findById('Vehicle', req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    const breakdown = await calculateRentalPrice(vehicle, pickupDate, returnDate);

    res.status(200).json({
      success: true,
      breakdown
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Create new vehicle
// @route   POST /api/vehicles
// @access  Private (Owner, Admin)
exports.createVehicle = async (req, res) => {
  try {
    const {
      name,
      brand,
      registrationNumber,
      category,
      vehicleType,
      description,
      dailyRate,
      mileage,
      fuelType,
      transmission,
      seatingCapacity,
      location,
      images,
      features
    } = req.body;

    if (!name || !brand || !registrationNumber || !category || !dailyRate) {
      return res.status(400).json({ success: false, message: 'Please fill in all mandatory vehicle fields.' });
    }

    // Check duplicate registration
    const existing = await Repository.findOne('Vehicle', { registrationNumber: registrationNumber.toUpperCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A vehicle with this registration number already exists.' });
    }

    // Default image if not provided
    let vehicleImages = images && images.length ? images : [];
    if (req.file) {
      vehicleImages = [`/uploads/vehicles/${req.file.filename}`];
    } else if (!vehicleImages.length) {
      vehicleImages = ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'];
    }

    // Automatically assign vehicleId like VH-100X
    const count = await Repository.count('Vehicle');
    const vehicleId = `VH-${1000 + count + 1}`;

    const newVehicle = await Repository.create('Vehicle', {
      vehicleId,
      name: name.trim(),
      brand: brand.trim(),
      registrationNumber: registrationNumber.toUpperCase().trim(),
      category,
      vehicleType: vehicleType || (['Bike', 'Scooter'].includes(category) ? 'Two-Wheeler' : 'Car'),
      description: description || '',
      images: vehicleImages,
      dailyRate: Number(dailyRate),
      mileage: mileage || '18 km/l',
      fuelType: fuelType || 'Petrol',
      transmission: transmission || 'Manual',
      seatingCapacity: Number(seatingCapacity) || (['Bike', 'Scooter'].includes(category) ? 2 : 5),
      location: location || 'Central Hub',
      ownerId: req.user._id,
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal',
      approvalStatus: req.user.role === 'admin' ? 'Approved' : 'Approved', // Auto-approved for smooth demonstration
      rating: 4.8,
      totalRatingsCount: 1,
      features: features || ['Air Conditioner', 'Bluetooth', 'GPS Navigation']
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle listing created successfully',
      data: newVehicle
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private (Owner, Admin)
exports.updateVehicle = async (req, res) => {
  try {
    const vehicle = await Repository.findById('Vehicle', req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    // Ownership check: only owner of vehicle or admin can update
    if (req.user.role !== 'admin' && String(vehicle.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify another owner\'s vehicle.' });
    }

    const updated = await Repository.findByIdAndUpdate('Vehicle', req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Vehicle updated successfully',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete or deactivate vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private (Owner, Admin)
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Repository.findById('Vehicle', req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (req.user.role !== 'admin' && String(vehicle.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete another owner\'s vehicle.' });
    }

    // Check if vehicle has active or confirmed bookings
    const activeBookings = await Repository.find('Booking', {
      vehicleId: String(vehicle._id),
      bookingStatus: { $in: ['Active', 'Confirmed', 'Pending'] }
    });

    if (activeBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete vehicle with active or upcoming reservations. Mark as inactive instead.'
      });
    }

    await Repository.findByIdAndDelete('Vehicle', req.params.id);

    res.status(200).json({
      success: true,
      message: 'Vehicle listing deleted successfully.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
