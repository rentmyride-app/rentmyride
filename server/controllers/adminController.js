const { Repository } = require('../utils/repository');

// @desc    Get all registered users with role filter
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, status } = req.query;
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await Repository.find('User', query, { createdAt: -1 });

    const safeUsers = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      kycStatus: u.kycStatus,
      status: u.status,
      createdAt: u.createdAt
    }));

    res.status(200).json({
      success: true,
      count: safeUsers.length,
      data: safeUsers
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update user account status (active / suspended)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or suspended.' });
    }

    const updated = await Repository.findByIdAndUpdate('User', req.params.id, { status });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      message: `User account is now ${status}.`,
      data: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        status: updated.status
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Admin: Get all vehicles including pending approval
// @route   GET /api/admin/vehicles
// @access  Private (Admin)
exports.getAdminVehicles = async (req, res) => {
  try {
    const vehicles = await Repository.find('Vehicle', {}, { createdAt: -1 });

    const enriched = await Promise.all(
      vehicles.map(async (v) => {
        const owner = await Repository.findById('User', v.ownerId);
        return {
          ...v,
          owner: owner ? {
            name: owner.name,
            email: owner.email,
            phone: owner.phone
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

// @desc    Admin: Approve or Reject vehicle listing
// @route   PUT /api/admin/vehicles/:id/approval
// @access  Private (Admin)
exports.updateVehicleApproval = async (req, res) => {
  try {
    const { approvalStatus } = req.body;
    if (!['Approved', 'Rejected', 'Pending Approval'].includes(approvalStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status.' });
    }

    const vehicle = await Repository.findByIdAndUpdate('Vehicle', req.params.id, {
      approvalStatus
    });

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Vehicle listing marked as ${approvalStatus}.`,
      data: vehicle
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Admin: Get complaints and disputes
// @route   GET /api/admin/complaints
// @access  Private (Admin)
exports.getComplaints = async (req, res) => {
  try {
    const complaints = await Repository.find('Complaint', {}, { createdAt: -1 });
    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Admin: Resolve complaint
// @route   PUT /api/admin/complaints/:id
// @access  Private (Admin)
exports.resolveComplaint = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;
    const updated = await Repository.findByIdAndUpdate('Complaint', req.params.id, {
      status,
      resolutionNotes
    });
    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
