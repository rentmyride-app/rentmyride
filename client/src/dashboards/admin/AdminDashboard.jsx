import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Users,
  Car,
  FileCheck,
  DollarSign,
  TrendingUp,
  Settings,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Ban,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [kycList, setKycList] = useState([]);
  const [pricingRules, setPricingRules] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'vehicles', 'kyc', 'pricing'
  const [notification, setNotification] = useState('');

  // KYC review modal
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState('');

  // Pricing Form state
  const [pricingForm, setPricingForm] = useState({
    SUV: 1.25,
    Sedan: 1.10,
    'Luxury Car': 1.50,
    Hatchback: 1.00,
    Bike: 1.00,
    Scooter: 1.00,
    taxRatePercent: 18,
    securityDepositDefault: 1000,
    lateFeePerDay: 500,
    demandPricingEnabled: false
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [reportsRes, usersRes, vehiclesRes, kycRes, pricingRes] = await Promise.all([
        api.get('/reports/admin'),
        api.get('/admin/users'),
        api.get('/admin/vehicles'),
        api.get('/kyc/all'),
        api.get('/pricing')
      ]);

      if (reportsRes.data.success) setStats(reportsRes.data.data);
      if (usersRes.data.success) setUsers(usersRes.data.data);
      if (vehiclesRes.data.success) setVehicles(vehiclesRes.data.data);
      if (kycRes.data.success) setKycList(kycRes.data.data);
      if (pricingRes.data.success) {
        setPricingRules(pricingRes.data.data);
        const p = pricingRes.data.data;
        setPricingForm({
          SUV: p.multipliers?.SUV || 1.25,
          Sedan: p.multipliers?.Sedan || 1.10,
          'Luxury Car': p.multipliers?.['Luxury Car'] || 1.50,
          Hatchback: p.multipliers?.Hatchback || 1.00,
          Bike: p.multipliers?.Bike || 1.00,
          Scooter: p.multipliers?.Scooter || 1.00,
          taxRatePercent: p.taxRatePercent || 18,
          securityDepositDefault: p.securityDepositDefault || 1000,
          lateFeePerDay: p.lateFeePerDay || 500,
          demandPricingEnabled: p.demandPricingEnabled || false
        });
      }
    } catch (err) {
      console.error('Failed to load admin portal:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (targetUser) => {
    const newStatus = targetUser.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await api.put(`/admin/users/${targetUser.id}/status`, { status: newStatus });
      if (res.data.success) {
        setNotification(`User account ${targetUser.name} is now ${newStatus}.`);
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const handleVehicleApproval = async (vehicleId, approvalStatus) => {
    try {
      const res = await api.put(`/admin/vehicles/${vehicleId}/approval`, { approvalStatus });
      if (res.data.success) {
        setNotification(`Vehicle listing updated to ${approvalStatus}.`);
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update vehicle approval.');
    }
  };

  const handleKYCReview = async (kycId, status) => {
    try {
      const res = await api.put(`/kyc/${kycId}/review`, {
        status,
        adminRemarks: reviewRemarks || (status === 'Verified' ? 'Approved by Admin' : 'Rejected due to document mismatch')
      });
      if (res.data.success) {
        setNotification(`KYC status updated to ${status}.`);
        setReviewItem(null);
        setReviewRemarks('');
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to review KYC submission.');
    }
  };

  const handleSavePricing = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        multipliers: {
          SUV: Number(pricingForm.SUV),
          Sedan: Number(pricingForm.Sedan),
          'Luxury Car': Number(pricingForm['Luxury Car']),
          Hatchback: Number(pricingForm.Hatchback),
          Bike: Number(pricingForm.Bike),
          Scooter: Number(pricingForm.Scooter),
          Other: 1.00
        },
        taxRatePercent: Number(pricingForm.taxRatePercent),
        securityDepositDefault: Number(pricingForm.securityDepositDefault),
        lateFeePerDay: Number(pricingForm.lateFeePerDay),
        demandPricingEnabled: Boolean(pricingForm.demandPricingEnabled)
      };

      const res = await api.put('/pricing', payload);
      if (res.data.success) {
        setNotification('System pricing multipliers & tax rules updated successfully.');
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save pricing configuration.');
    }
  };

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const summary = stats?.summary || {};

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Admin Header */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">
                Master Administration Control
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              RentMyRide Platform Command
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Protected administrator access for account verifications, listings, dynamic pricing, and audits.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300">
              Admin: {user?.email}
            </span>
          </div>
        </div>

        {notification && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notification}</span>
            </div>
            <button onClick={() => setNotification('')} className="font-bold text-emerald-800">×</button>
          </div>
        )}

        {/* METRICS TILES */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Recorded Platform Revenue</span>
            <div className="text-3xl font-extrabold text-emerald-600 font-display">
              ₹{(summary.totalRevenue || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">From verified paid bookings</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Registered Users</span>
            <div className="text-3xl font-extrabold text-slate-900 font-display">
              {summary.totalUsers || 0}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              {summary.totalCustomers || 0} Customers • {summary.totalOwners || 0} Owners
            </span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Listed Fleet</span>
            <div className="text-3xl font-extrabold text-blue-600 font-display">
              {summary.totalVehicles || 0}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Vehicles across all hubs</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Pending KYC Approvals</span>
            <div className="text-3xl font-extrabold text-amber-600 font-display">
              {summary.pendingKYC || 0}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Requires manual audit</span>
          </div>
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {[
            { id: 'overview', label: 'Analytics & Revenue' },
            { id: 'kyc', label: `KYC Verifications (${kycList.filter(k => k.status === 'Pending Verification').length})` },
            { id: 'users', label: `Users & Owners (${users.length})` },
            { id: 'vehicles', label: `Vehicle Listings (${vehicles.length})` },
            { id: 'pricing', label: 'Dynamic Pricing Multipliers' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                activeTab === tab.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ANALYTICS & CHARTS (RECHARTS) */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Monthly Revenue Bar Chart */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 font-display">Monthly Revenue Trends</h3>
                  <span className="text-xs text-blue-600 font-bold bg-blue-50 px-2.5 py-1 rounded-full">Actual Recorded Payments</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats?.monthlyRevenue || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                      <Tooltip
                        formatter={(val) => [`₹${val.toLocaleString('en-IN')}`, 'Revenue']}
                        contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '12px' }}
                      />
                      <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Distribution Pie Chart */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 font-display">Fleet Category Distribution</h3>
                  <span className="text-xs text-slate-400">Inventory by Type</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats?.categoryDistribution || []}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {(stats?.categoryDistribution || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: KYC VERIFICATION QUEUE */}
        {activeTab === 'kyc' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-display">Customer Identity & Licence Verification Queue</h3>
              <p className="text-xs text-slate-500">Audit driving licence and government IDs. Unverified customers cannot book vehicles.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Customer</th>
                    <th className="py-3.5 px-6">Licence Number</th>
                    <th className="py-3.5 px-6">Govt ID Type & No</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Admin Remarks</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {kycList.map((k) => (
                    <tr key={k._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-bold text-slate-900 block">{k.fullName}</span>
                        <span className="text-[10px] text-slate-400">{k.user?.email}</span>
                      </td>
                      <td className="py-4 px-6 font-mono font-bold text-slate-800">{k.licenseNumber}</td>
                      <td className="py-4 px-6">
                        <span className="font-semibold block">{k.idType}</span>
                        <span className="text-[10px] text-slate-400">{k.idNumber}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          k.status === 'Verified' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          k.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {k.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-[11px] text-slate-500 max-w-xs truncate">
                        {k.adminRemarks || '—'}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {k.status !== 'Verified' && (
                          <button
                            onClick={() => handleKYCReview(k._id, 'Verified')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                          >
                            Verify
                          </button>
                        )}
                        {k.status !== 'Rejected' && (
                          <button
                            onClick={() => handleKYCReview(k._id, 'Rejected')}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-display">User & Owner Account Management</h3>
              <p className="text-xs text-slate-500">Monitor registered accounts and suspend fraudulent or inactive users.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Name</th>
                    <th className="py-3.5 px-6">Email</th>
                    <th className="py-3.5 px-6">Role</th>
                    <th className="py-3.5 px-6">KYC Status</th>
                    <th className="py-3.5 px-6">Account Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900">{u.name}</td>
                      <td className="py-4 px-6 text-slate-600">{u.email}</td>
                      <td className="py-4 px-6">
                        <span className="capitalize font-bold text-blue-600">{u.role}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.kycStatus === 'Verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {u.kycStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleToggleUserStatus(u)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                              u.status === 'active'
                                ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: VEHICLE LISTINGS & APPROVAL */}
        {activeTab === 'vehicles' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-display">All Listed Vehicles</h3>
              <p className="text-xs text-slate-500">Approve or reject owner listings before they appear in public search.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Vehicle</th>
                    <th className="py-3.5 px-6">Category</th>
                    <th className="py-3.5 px-6">Owner</th>
                    <th className="py-3.5 px-6">Daily Rate</th>
                    <th className="py-3.5 px-6">Approval Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vehicles.map((v) => (
                    <tr key={v._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-bold text-slate-900 block">{v.name}</span>
                        <span className="text-[10px] text-slate-400">{v.registrationNumber}</span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{v.category}</td>
                      <td className="py-4 px-6">
                        <span className="font-semibold block">{v.owner?.name || 'Owner'}</span>
                        <span className="text-[10px] text-slate-400">{v.owner?.email}</span>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900">₹{v.dailyRate} / day</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          v.approvalStatus === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          v.approvalStatus === 'Rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {v.approvalStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-1.5">
                        {v.approvalStatus !== 'Approved' && (
                          <button
                            onClick={() => handleVehicleApproval(v._id, 'Approved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]"
                          >
                            Approve
                          </button>
                        )}
                        {v.approvalStatus !== 'Rejected' && (
                          <button
                            onClick={() => handleVehicleApproval(v._id, 'Rejected')}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: DYNAMIC PRICING MULTIPLIERS */}
        {activeTab === 'pricing' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-base font-bold text-slate-900 font-display">Configure Dynamic Pricing Rules</h3>
              <p className="text-xs text-slate-500">Configure vehicle category multipliers, GST tax rates, and default security deposits.</p>
            </div>

            <form onSubmit={handleSavePricing} className="space-y-6">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Category Multipliers (Milestone 2 Specification)
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {['SUV', 'Sedan', 'Luxury Car', 'Hatchback', 'Bike', 'Scooter'].map((cat) => (
                  <div key={cat} className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">{cat}</label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.5"
                      max="3.0"
                      value={pricingForm[cat]}
                      onChange={(e) => setPricingForm({ ...pricingForm, [cat]: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-blue-600"
                    />
                  </div>
                ))}
              </div>

              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider pt-4 border-t border-slate-100">
                Taxes, Deposits & Late Return Surcharges
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Applicable GST Tax Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={pricingForm.taxRatePercent}
                    onChange={(e) => setPricingForm({ ...pricingForm, taxRatePercent: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Default Security Deposit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={pricingForm.securityDepositDefault}
                    onChange={(e) => setPricingForm({ ...pricingForm, securityDepositDefault: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Late Return Fee Per Day (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={pricingForm.lateFeePerDay}
                    onChange={(e) => setPricingForm({ ...pricingForm, lateFeePerDay: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20"
                >
                  Save Global Pricing Rules
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
