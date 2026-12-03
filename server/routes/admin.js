const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  updateUserStatus,
  getAdminVehicles,
  updateVehicleApproval,
  getComplaints,
  resolveComplaint
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes protected and role-gated
router.use(protect);
router.use(authorize('admin'));

router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/vehicles', getAdminVehicles);
router.put('/vehicles/:id/approval', updateVehicleApproval);
router.get('/complaints', getComplaints);
router.put('/complaints/:id', resolveComplaint);

module.exports = router;
