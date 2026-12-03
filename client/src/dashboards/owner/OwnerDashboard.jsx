import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Car,
  Plus,
  Wrench,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  TrendingUp,
  Percent,
  Calendar,
  AlertTriangle,
  Upload,
  RotateCcw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myVehicles, setMyVehicles] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('fleet'); // 'fleet', 'requests', 'add'

  // Add Vehicle Form state
  const [addForm, setAddForm] = useState({
    name: '',
    brand: '',
    registrationNumber: '',
    category: 'SUV',
    vehicleType: 'Car',
    dailyRate: 2000,
    mileage: '18 km/l',
    fuelType: 'Petrol',
    transmission: 'Manual',
    seatingCapacity: 5,
    location: 'Mumbai Hub',
    description: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [savingVehicle, setSavingVehicle] = useState(false);

  // Return vehicle modal state
  const [returnBooking, setReturnBooking] = useState(null);
  const [markMaintenance, setMarkMaintenance] = useState(false);
  const [returnCondition, setReturnCondition] = useState('Good');
  const [returnNotes, setReturnNotes] = useState('');
  const [returnSubmitting, setReturnSubmitting] = useState(false);

  const [notification, setNotification] = useState('');

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const fetchOwnerData = async () => {
    setLoading(true);
    try {
      const [statsRes, vehiclesRes, requestsRes] = await Promise.all([
        api.get('/reports/owner'),
        api.get('/owners/my-vehicles'),
        api.get('/owners/booking-requests')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (vehiclesRes.data.success) setMyVehicles(vehiclesRes.data.data);
      if (requestsRes.data.success) setBookingRequests(requestsRes.data.data);
    } catch (err) {
      console.error('Failed to load owner dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setSavingVehicle(true);
    const formData = new FormData();
    Object.keys(addForm).forEach(k => formData.append(k, addForm[k]));
    if (imageFile) {
      formData.append('vehicleImage', imageFile);
    }

    try {
      const res = await api.post('/vehicles', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setNotification('Vehicle listing added successfully!');
        setActiveTab('fleet');
        fetchOwnerData();
        setAddForm({
          name: '',
          brand: '',
          registrationNumber: '',
          category: 'SUV',
          vehicleType: 'Car',
          dailyRate: 2000,
          mileage: '18 km/l',
          fuelType: 'Petrol',
          transmission: 'Manual',
          seatingCapacity: 5,
          location: 'Mumbai Hub',
          description: ''
        });
        setImageFile(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add vehicle.');
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      const res = await api.put(`/bookings/${bookingId}/status`, { status: newStatus });
      if (res.data.success) {
        setNotification(`Booking request marked as ${newStatus}.`);
        fetchOwnerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status.');
    }
  };

  const handleToggleMaintenance = async (vehicle) => {
    const newStatus = vehicle.availabilityStatus === 'Under Maintenance' ? 'Available' : 'Under Maintenance';
    try {
      const res = await api.put(`/vehicles/${vehicle._id}`, { availabilityStatus: newStatus });
      if (res.data.success) {
        setNotification(`Vehicle status updated to ${newStatus}.`);
        fetchOwnerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update vehicle status.');
    }
  };

  const handleProcessReturn = async (e) => {
    e.preventDefault();
    if (!returnBooking) return;
    setReturnSubmitting(true);

    try {
      const res = await api.post(`/bookings/${returnBooking._id}/return`, {
        returnCondition,
        markMaintenance,
        maintenanceReason: returnNotes || 'Scheduled inspection after return'
      });

      if (res.data.success) {
        setNotification(`Vehicle return processed! Late fee: ₹${res.data.lateFee || 0}`);
        setReturnBooking(null);
        fetchOwnerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process return.');
    } finally {
      setReturnSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
              Vehicle Owner Operations Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              {user?.name}'s Fleet
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your listed vehicles, approve booking requests, track earnings, and log vehicle maintenance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('add')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>List New Vehicle</span>
            </button>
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

        {/* OWNER METRIC TILES */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Fleet</span>
            <div className="text-3xl font-extrabold text-slate-900 font-display">{stats?.totalVehicles || 0}</div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
              <span className="text-emerald-600 font-bold">{stats?.availableVehicles || 0} Available</span>
              <span>•</span>
              <span className="text-amber-600 font-bold">{stats?.maintenanceVehicles || 0} In Service</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Fleet Utilization</span>
            <div className="text-3xl font-extrabold text-blue-600 font-display">{stats?.utilizationPercentage || 0}%</div>
            <span className="text-[11px] text-slate-500 mt-1 block">Active rentals / Total fleet</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Bookings</span>
            <div className="text-3xl font-extrabold text-slate-900 font-display">{stats?.totalBookings || 0}</div>
            <span className="text-[11px] text-amber-600 font-bold mt-1 block">{stats?.pendingRequests || 0} Pending Requests</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Owner Earnings</span>
            <div className="text-3xl font-extrabold text-emerald-600 font-display">₹{(stats?.totalEarnings || 0).toLocaleString('en-IN')}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">Net base rental revenue</span>
          </div>
        </div>

        {/* MONTHLY EARNINGS CHART */}
        {stats?.earningsByMonth && stats.earningsByMonth.length > 0 && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Monthly Rental Revenue</h3>
                <p className="text-xs text-slate-500">Historical performance across the past 6 months.</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                Active Fleet
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.earningsByMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip
                    formatter={(val) => [`₹${val.toLocaleString('en-IN')}`, 'Earnings']}
                    contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '12px' }}
                  />
                  <Bar dataKey="earnings" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* TABS CONTROLLER */}
        <div className="flex gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('fleet')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'fleet' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Vehicles ({myVehicles.length})
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'requests' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Booking Requests ({bookingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'add' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            + Add New Vehicle
          </button>
        </div>

        {/* TAB 1: FLEET TABLE */}
        {activeTab === 'fleet' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Vehicle</th>
                    <th className="py-3.5 px-6">Category</th>
                    <th className="py-3.5 px-6">Reg Number</th>
                    <th className="py-3.5 px-6">Daily Rate</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myVehicles.map((v) => (
                    <tr key={v._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={v.images?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=100&q=80'}
                            alt={v.name}
                            className="w-12 h-8 object-cover rounded-lg bg-slate-100"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{v.name}</span>
                            <span className="text-[10px] text-slate-400">{v.vehicleId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{v.category}</td>
                      <td className="py-4 px-6 font-mono text-slate-700">{v.registrationNumber}</td>
                      <td className="py-4 px-6 font-bold text-slate-900">₹{v.dailyRate} / day</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          v.availabilityStatus === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : v.availabilityStatus === 'Under Maintenance'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {v.availabilityStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => handleToggleMaintenance(v)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-[11px]"
                        >
                          {v.availabilityStatus === 'Under Maintenance' ? 'Mark Available' : 'Send to Maintenance'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: BOOKING REQUESTS & RETURN MANAGEMENT */}
        {activeTab === 'requests' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Booking Ref</th>
                    <th className="py-3.5 px-6">Customer</th>
                    <th className="py-3.5 px-6">Vehicle</th>
                    <th className="py-3.5 px-6">Scheduled Dates</th>
                    <th className="py-3.5 px-6">Payment</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookingRequests.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-slate-900">{b.bookingId}</td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-slate-800 block">{b.customer?.name}</span>
                        <span className="text-[10px] text-slate-400">{b.customer?.phone}</span>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900">{b.vehicle?.name}</td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-slate-800 block">
                          {new Date(b.pickupDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} → {new Date(b.returnDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                        <span className="text-[10px] text-slate-400">{b.rentalDays} Day(s)</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {b.paymentStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.bookingStatus === 'Confirmed' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {b.bookingStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-1.5">
                        {['Confirmed', 'Active'].includes(b.bookingStatus) && (
                          <button
                            onClick={() => setReturnBooking(b)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-sm"
                          >
                            Record Return
                          </button>
                        )}
                        {b.bookingStatus === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(b._id, 'Confirmed')}
                              className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold text-[11px]"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(b._id, 'Rejected')}
                              className="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold text-[11px]"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ADD VEHICLE FORM */}
        {activeTab === 'add' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 font-display pb-4 border-b border-slate-100 mb-6">
              List a New Vehicle in Your Fleet
            </h2>

            <form onSubmit={handleAddVehicle} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Vehicle Name & Model</label>
                  <input
                    type="text"
                    required
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="e.g. Maruti Swift ZXi"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Brand / Manufacturer</label>
                  <input
                    type="text"
                    required
                    value={addForm.brand}
                    onChange={(e) => setAddForm({ ...addForm, brand: e.target.value })}
                    placeholder="e.g. Maruti Suzuki"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Registration Number</label>
                  <input
                    type="text"
                    required
                    value={addForm.registrationNumber}
                    onChange={(e) => setAddForm({ ...addForm, registrationNumber: e.target.value })}
                    placeholder="MH 02 AB 1234"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Category</label>
                  <select
                    value={addForm.category}
                    onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Hatchback">Hatchback</option>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Luxury Car">Luxury Car</option>
                    <option value="Bike">Bike</option>
                    <option value="Scooter">Scooter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Daily Rental Rate (₹)</label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={addForm.dailyRate}
                    onChange={(e) => setAddForm({ ...addForm, dailyRate: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Fuel Type</label>
                  <select
                    value={addForm.fuelType}
                    onChange={(e) => setAddForm({ ...addForm, fuelType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Transmission</label>
                  <select
                    value={addForm.transmission}
                    onChange={(e) => setAddForm({ ...addForm, transmission: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Manual">Manual</option>
                    <option value="Automatic">Automatic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Seating Capacity</label>
                  <input
                    type="number"
                    value={addForm.seatingCapacity}
                    onChange={(e) => setAddForm({ ...addForm, seatingCapacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Hub Location</label>
                  <input
                    type="text"
                    value={addForm.location}
                    onChange={(e) => setAddForm({ ...addForm, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">Vehicle Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingVehicle}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20"
                >
                  {savingVehicle ? 'Listing Vehicle...' : 'Publish Vehicle'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* RECORD VEHICLE RETURN MODAL */}
        {returnBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 font-display">Record Vehicle Return</h3>
                <button onClick={() => setReturnBooking(null)} className="text-slate-400 hover:text-slate-700 text-lg">×</button>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl text-xs space-y-1">
                <p><span className="font-bold">Booking Ref:</span> {returnBooking.bookingId}</p>
                <p><span className="font-bold">Vehicle:</span> {returnBooking.vehicle?.name}</p>
                <p><span className="font-bold">Customer:</span> {returnBooking.customer?.name}</p>
                <p><span className="font-bold">Scheduled Return:</span> {new Date(returnBooking.returnDate).toLocaleDateString()}</p>
              </div>

              <form onSubmit={handleProcessReturn} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold uppercase text-slate-500 tracking-wider mb-1.5">Vehicle Condition Inspection</label>
                  <select
                    value={returnCondition}
                    onChange={(e) => setReturnCondition(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Good">Good / Normal Wear</option>
                    <option value="Minor Scratches">Minor Scratches (Clear)</option>
                    <option value="Needs Cleaning">Needs Cleaning / Wash</option>
                    <option value="Needs Maintenance">Requires Workshop Service</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="markMaint"
                    checked={markMaintenance}
                    onChange={(e) => setMarkMaintenance(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <label htmlFor="markMaint" className="font-semibold text-slate-800">
                    Immediately send vehicle to "Under Maintenance"
                  </label>
                </div>

                {markMaintenance && (
                  <div>
                    <label className="block font-bold uppercase text-slate-500 tracking-wider mb-1">Reason for Maintenance</label>
                    <input
                      type="text"
                      value={returnNotes}
                      onChange={(e) => setReturnNotes(e.target.value)}
                      placeholder="e.g. Brake pad wear & interior vacuuming"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setReturnBooking(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={returnSubmitting}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-500/20"
                  >
                    {returnSubmitting ? 'Processing...' : 'Confirm Return & Calculate Fees'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
