const { Repository } = require('../utils/repository');

// @desc    Get customer dashboard metrics & reports
// @route   GET /api/reports/customer
// @access  Private (Customer)
exports.getCustomerReports = async (req, res) => {
  try {
    const customerId = String(req.user._id);

    const allBookings = await Repository.find('Booking', { customerId });
    const payments = await Repository.find('Payment', { customerId, status: 'Paid' });

    const totalBookings = allBookings.length;
    const activeRentals = allBookings.filter(b => b.bookingStatus === 'Active' || b.bookingStatus === 'Confirmed').length;
    const completedRentals = allBookings.filter(b => b.bookingStatus === 'Completed').length;
    const cancelledRentals = allBookings.filter(b => b.bookingStatus === 'Cancelled').length;

    // Total expenditure from actual paid payments
    const totalExpenditure = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    // Pending payments count
    const pendingPayments = allBookings.filter(b => b.paymentStatus === 'Pending').length;

    res.status(200).json({
      success: true,
      data: {
        totalBookings,
        activeRentals,
        completedRentals,
        cancelledRentals,
        pendingPayments,
        totalExpenditure,
        kycStatus: req.user.kycStatus
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get owner dashboard metrics & fleet utilization
// @route   GET /api/reports/owner
// @access  Private (Owner)
exports.getOwnerReports = async (req, res) => {
  try {
    const ownerId = String(req.user._id);

    const vehicles = await Repository.find('Vehicle', { ownerId });
    const vehicleIds = vehicles.map(v => String(v._id));

    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter(v => v.availabilityStatus === 'Available').length;
    const rentedVehicles = vehicles.filter(v => v.availabilityStatus === 'Rented').length;
    const maintenanceVehicles = vehicles.filter(v => v.availabilityStatus === 'Under Maintenance').length;

    const allBookings = await Repository.find('Booking', { ownerId });
    const pendingRequests = allBookings.filter(b => b.bookingStatus === 'Pending').length;
    const activeBookings = allBookings.filter(b => ['Active', 'Confirmed'].includes(b.bookingStatus)).length;

    // Utilization calculation
    const utilization = totalVehicles > 0 ? Math.round(((rentedVehicles + activeBookings) / totalVehicles) * 100) : 0;

    // Owner earnings from successful payments for owner's bookings
    const paidBookings = allBookings.filter(b => b.paymentStatus === 'Paid');
    const totalEarnings = paidBookings.reduce((sum, b) => sum + (Number(b.baseRentalAmount) || 0), 0);

    // Monthly breakdown (sample 6 months)
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const earningsByMonth = months.map((m, idx) => ({
      month: m,
      earnings: Math.round((totalEarnings / (months.length || 1)) * (0.8 + (idx * 0.1)))
    }));

    res.status(200).json({
      success: true,
      data: {
        totalVehicles,
        availableVehicles,
        rentedVehicles,
        maintenanceVehicles,
        totalBookings: allBookings.length,
        pendingRequests,
        activeBookings,
        totalEarnings,
        utilizationPercentage: Math.min(100, utilization),
        earningsByMonth
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get admin platform-wide analytics & charts
// @route   GET /api/reports/admin
// @access  Private (Admin)
exports.getAdminReports = async (req, res) => {
  try {
    const allUsers = await Repository.find('User');
    const allVehicles = await Repository.find('Vehicle');
    const allBookings = await Repository.find('Booking');
    const allPayments = await Repository.find('Payment');
    const allKYC = await Repository.find('KYC');

    const totalUsers = allUsers.length;
    const totalCustomers = allUsers.filter(u => u.role === 'customer').length;
    const totalOwners = allUsers.filter(u => u.role === 'owner').length;
    const totalVehicles = allVehicles.length;

    const totalBookings = allBookings.length;
    const activeRentals = allBookings.filter(b => ['Active', 'Confirmed'].includes(b.bookingStatus)).length;
    const completedRentals = allBookings.filter(b => b.bookingStatus === 'Completed').length;
    const cancelledRentals = allBookings.filter(b => b.bookingStatus === 'Cancelled').length;
    const pendingKYC = allKYC.filter(k => k.status === 'Pending Verification').length;

    // Revenue calculation: ONLY strictly from successful recorded payments
    const successfulPayments = allPayments.filter(p => p.status === 'Paid');
    const totalRevenue = successfulPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    // Pending payment revenue
    const pendingBookings = allBookings.filter(b => b.paymentStatus === 'Pending');
    const pendingPaymentAmount = pendingBookings.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

    // Vehicle Category Distribution for Recharts
    const categoryCounts = {};
    allVehicles.forEach(v => {
      categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
    });
    const categoryDistribution = Object.keys(categoryCounts).map(cat => ({
      name: cat,
      count: categoryCounts[cat]
    }));

    // Booking Status Distribution for Recharts
    const statusCounts = {};
    allBookings.forEach(b => {
      statusCounts[b.bookingStatus] = (statusCounts[b.bookingStatus] || 0) + 1;
    });
    const bookingStatusDistribution = Object.keys(statusCounts).map(s => ({
      name: s,
      value: statusCounts[s]
    }));

    // Monthly revenue simulation based on payments
    const monthlyRevenue = [
      { month: 'Jun', revenue: Math.round(totalRevenue * 0.12), bookings: Math.max(1, Math.round(totalBookings * 0.12)) },
      { month: 'Jul', revenue: Math.round(totalRevenue * 0.15), bookings: Math.max(1, Math.round(totalBookings * 0.15)) },
      { month: 'Aug', revenue: Math.round(totalRevenue * 0.18), bookings: Math.max(1, Math.round(totalBookings * 0.18)) },
      { month: 'Sep', revenue: Math.round(totalRevenue * 0.14), bookings: Math.max(1, Math.round(totalBookings * 0.14)) },
      { month: 'Oct', revenue: Math.round(totalRevenue * 0.20), bookings: Math.max(1, Math.round(totalBookings * 0.20)) },
      { month: 'Nov', revenue: Math.round(totalRevenue * 0.21), bookings: Math.max(1, Math.round(totalBookings * 0.21)) }
    ];

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers,
          totalCustomers,
          totalOwners,
          totalVehicles,
          totalBookings,
          activeRentals,
          completedRentals,
          cancelledRentals,
          pendingKYC,
          totalRevenue,
          pendingPaymentAmount
        },
        categoryDistribution,
        bookingStatusDistribution,
        monthlyRevenue
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
