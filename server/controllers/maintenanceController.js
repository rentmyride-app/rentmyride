const { Repository } = require('../utils/repository');

// @desc    Get maintenance records
// @route   GET /api/maintenance
// @access  Private (Owner, Admin)
exports.getMaintenances = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'owner') {
      query.ownerId = String(req.user._id);
    }

    const records = await Repository.find('Maintenance', query, { createdAt: -1 });

    const enriched = await Promise.all(
      records.map(async (m) => {
        const vehicle = await Repository.findById('Vehicle', m.vehicleId);
        return {
          ...m,
          vehicle: vehicle ? {
            name: vehicle.name,
            brand: vehicle.brand,
            registrationNumber: vehicle.registrationNumber
          } : null
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create maintenance task (sends vehicle to Under Maintenance)
// @route   POST /api/maintenance
// @access  Private (Owner, Admin)
exports.createMaintenance = async (req, res) => {
  try {
    const { vehicleId, title, description, cost, serviceType, startDate } = req.body;

    if (!vehicleId || !title) {
      return res.status(400).json({ success: false, message: 'Vehicle and maintenance title are required.' });
    }

    const vehicle = await Repository.findById('Vehicle', vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    if (req.user.role === 'owner' && String(vehicle.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized to service another owner\'s vehicle.' });
    }

    const record = await Repository.create('Maintenance', {
      vehicleId: vehicle._id,
      ownerId: vehicle.ownerId,
      title: title.trim(),
      description: description || '',
      cost: Number(cost) || 0,
      serviceType: serviceType || 'Periodic Service',
      startDate: startDate || new Date().toISOString(),
      status: 'In Progress'
    });

    // Mark vehicle Under Maintenance
    await Repository.findByIdAndUpdate('Vehicle', vehicle._id, {
      availabilityStatus: 'Under Maintenance',
      maintenanceStatus: 'In Service'
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle marked Under Maintenance and service record created.',
      data: record
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Complete maintenance (restores vehicle availability)
// @route   PUT /api/maintenance/:id/complete
// @access  Private (Owner, Admin)
exports.completeMaintenance = async (req, res) => {
  try {
    const { cost, notes } = req.body;
    const record = await Repository.findById('Maintenance', req.params.id);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Maintenance record not found.' });
    }

    const updated = await Repository.findByIdAndUpdate('Maintenance', req.params.id, {
      status: 'Completed',
      endDate: new Date().toISOString(),
      cost: cost !== undefined ? Number(cost) : record.cost,
      description: notes ? `${record.description} | Completed: ${notes}` : record.description
    });

    // Make vehicle available again
    await Repository.findByIdAndUpdate('Vehicle', record.vehicleId, {
      availabilityStatus: 'Available',
      maintenanceStatus: 'Normal'
    });

    res.status(200).json({
      success: true,
      message: 'Maintenance completed. Vehicle is now Available for bookings.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
