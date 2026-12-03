const { Repository } = require('../utils/repository');

// @desc    Submit or update KYC verification documents
// @route   POST /api/kyc/submit
// @access  Private (Customer)
exports.submitKYC = async (req, res) => {
  try {
    const { fullName, licenseNumber, idType, idNumber } = req.body;

    if (!fullName || !licenseNumber || !idNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full legal name, driving license number, and government ID number.'
      });
    }

    let licenseDocUrl = '';
    let idDocUrl = '';

    if (req.files) {
      if (req.files.licenseDoc && req.files.licenseDoc[0]) {
        licenseDocUrl = `/uploads/documents/${req.files.licenseDoc[0].filename}`;
      }
      if (req.files.idDoc && req.files.idDoc[0]) {
        idDocUrl = `/uploads/documents/${req.files.idDoc[0].filename}`;
      }
    }

    // Default mock documents if no file provided in demo
    if (!licenseDocUrl) {
      licenseDocUrl = 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&w=600&q=80';
    }
    if (!idDocUrl) {
      idDocUrl = 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80';
    }

    let existingKYC = await Repository.findOne('KYC', { customerId: String(req.user._id) });
    let kycRecord;

    if (existingKYC) {
      kycRecord = await Repository.findByIdAndUpdate('KYC', existingKYC._id, {
        fullName: fullName.trim(),
        licenseNumber: licenseNumber.trim().toUpperCase(),
        idType: idType || 'Aadhaar Card',
        idNumber: idNumber.trim(),
        licenseDocUrl,
        idDocUrl,
        status: 'Pending Verification',
        adminRemarks: ''
      });
    } else {
      kycRecord = await Repository.create('KYC', {
        customerId: req.user._id,
        fullName: fullName.trim(),
        licenseNumber: licenseNumber.trim().toUpperCase(),
        idType: idType || 'Aadhaar Card',
        idNumber: idNumber.trim(),
        licenseDocUrl,
        idDocUrl,
        status: 'Pending Verification',
        adminRemarks: ''
      });
    }

    // Update customer's user record kycStatus
    await Repository.findByIdAndUpdate('User', req.user._id, {
      kycStatus: 'Pending Verification'
    });

    res.status(200).json({
      success: true,
      message: 'KYC documents submitted successfully. Verification pending admin review.',
      data: kycRecord
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get user's KYC submission status
// @route   GET /api/kyc/my-status
// @access  Private
exports.getMyKYCStatus = async (req, res) => {
  try {
    const kyc = await Repository.findOne('KYC', { customerId: String(req.user._id) });
    res.status(200).json({
      success: true,
      status: req.user.kycStatus,
      data: kyc
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Admin: List all KYC submissions
// @route   GET /api/kyc/all
// @access  Private (Admin)
exports.getAllKYC = async (req, res) => {
  try {
    const list = await Repository.find('KYC', {}, { createdAt: -1 });

    const enriched = await Promise.all(
      list.map(async (k) => {
        const user = await Repository.findById('User', k.customerId);
        return {
          ...k,
          user: user ? {
            name: user.name,
            email: user.email,
            phone: user.phone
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

// @desc    Admin: Review and approve/reject KYC
// @route   PUT /api/kyc/:id/review
// @access  Private (Admin)
exports.reviewKYC = async (req, res) => {
  try {
    const { status, adminRemarks } = req.body;

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Verified or Rejected.' });
    }

    const kyc = await Repository.findById('KYC', req.params.id);
    if (!kyc) {
      return res.status(404).json({ success: false, message: 'KYC submission not found.' });
    }

    const updatedKYC = await Repository.findByIdAndUpdate('KYC', req.params.id, {
      status,
      adminRemarks: adminRemarks || '',
      verifiedAt: status === 'Verified' ? new Date().toISOString() : null,
      verifiedBy: req.user._id
    });

    // Update customer User record
    await Repository.findByIdAndUpdate('User', kyc.customerId, {
      kycStatus: status
    });

    res.status(200).json({
      success: true,
      message: `KYC successfully updated to ${status}.`,
      data: updatedKYC
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
