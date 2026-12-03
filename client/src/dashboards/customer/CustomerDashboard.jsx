import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import {
  Car,
  Calendar,
  CreditCard,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Printer,
  Star,
  MessageSquare,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal state
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        api.get('/reports/customer'),
        api.get('/bookings')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (bookingsRes.data.success) setBookings(bookingsRes.data.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      const res = await api.put(`/bookings/${bookingId}/cancel`, {
        reason: 'Customer initiated cancellation from dashboard'
      });
      if (res.data.success) {
        setActionMessage('Booking cancelled successfully.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      const res = await api.post('/reviews', {
        bookingId: reviewBooking._id,
        rating: Number(rating),
        comment
      });
      if (res.data.success) {
        setActionMessage('Review submitted successfully! Thank you for your feedback.');
        setReviewBooking(null);
        setComment('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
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
        
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
              Customer Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Welcome, {user?.name}!
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your rentals, payment receipts, and profile verification status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/kyc-verification"
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                user?.kycStatus === 'Verified'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>KYC: {user?.kycStatus}</span>
            </Link>

            <Link
              to="/vehicles"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20"
            >
              Browse Fleet
            </Link>
          </div>
        </div>

        {actionMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{actionMessage}</span>
            </div>
            <button onClick={() => setActionMessage('')} className="text-emerald-800 font-bold">×</button>
          </div>
        )}

        {/* METRIC STATS CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Total Bookings
            </span>
            <div className="text-3xl font-extrabold text-slate-900 font-display">
              {stats?.totalBookings || 0}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Lifetime reservations</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Active Rentals
            </span>
            <div className="text-3xl font-extrabold text-blue-600 font-display">
              {stats?.activeRentals || 0}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Current or upcoming</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Completed Rentals
            </span>
            <div className="text-3xl font-extrabold text-emerald-600 font-display">
              {stats?.completedRentals || 0}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Successfully returned</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Total Expenditure
            </span>
            <div className="text-3xl font-extrabold text-slate-900 font-display">
              ₹{(stats?.totalExpenditure || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Recorded verified payments</span>
          </div>
        </div>

        {/* BOOKINGS TABLE / LIST */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">My Bookings & Reservations</h2>
              <p className="text-xs text-slate-500">Track reservations, download receipts, and submit post-trip reviews.</p>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Car className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No bookings found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">You haven't made any vehicle reservations yet.</p>
              <Link to="/vehicles" className="inline-block mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold">
                Browse Vehicles
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Booking Ref</th>
                    <th className="py-3.5 px-6">Vehicle</th>
                    <th className="py-3.5 px-6">Dates</th>
                    <th className="py-3.5 px-6">Total Amount</th>
                    <th className="py-3.5 px-6">Payment Status</th>
                    <th className="py-3.5 px-6">Booking Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900 font-mono">
                        {b.bookingId}
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.vehicle?.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=100&q=80'}
                            alt={b.vehicle?.name}
                            className="w-10 h-7 object-cover rounded-lg bg-slate-100"
                          />
                          <div>
                            <span className="font-bold text-slate-800 block">{b.vehicle?.name || 'Vehicle'}</span>
                            <span className="text-[10px] text-slate-400">{b.vehicle?.registrationNumber}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-800 block">
                            {new Date(b.pickupDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} → {new Date(b.returnDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                          <span className="text-[10px] text-slate-400">{b.rentalDays} Day(s)</span>
                        </div>
                      </td>

                      <td className="py-4 px-6 font-bold text-slate-900">
                        ₹{b.totalAmount?.toLocaleString('en-IN')}
                      </td>

                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          b.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.paymentStatus === 'Refunded'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {b.paymentStatus}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          b.bookingStatus === 'Completed'
                            ? 'bg-slate-100 text-slate-700'
                            : b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Active'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : b.bookingStatus === 'Cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {b.bookingStatus}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right space-x-2">
                        {b.paymentStatus === 'Paid' ? (
                          <Link
                            to={`/receipt/${b._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-[11px]"
                            title="Print Receipt"
                          >
                            <Printer className="w-3.5 h-3.5 text-blue-600" />
                            <span>Receipt</span>
                          </Link>
                        ) : (
                          <Link
                            to={`/payment-simulation/${b._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white font-semibold text-[11px] shadow-sm hover:bg-blue-500"
                          >
                            <span>Pay</span>
                          </Link>
                        )}

                        {b.bookingStatus === 'Completed' && (
                          <button
                            onClick={() => setReviewBooking(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold text-[11px] hover:bg-amber-100"
                          >
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>Review</span>
                          </button>
                        )}

                        {['Pending', 'Confirmed'].includes(b.bookingStatus) && (
                          <button
                            onClick={() => handleCancelBooking(b._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold text-[11px]"
                          >
                            <span>Cancel</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* REVIEW SUBMISSION MODAL */}
        {reviewBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Submit Trip Review
                </h3>
                <button onClick={() => setReviewBooking(null)} className="text-slate-400 hover:text-slate-700 text-lg">×</button>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-slate-500">Vehicle:</span>
                <p className="text-sm font-bold text-slate-900">{reviewBooking.vehicle?.name}</p>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
                    Rating (1 to 5 Stars)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-6 h-6 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">{rating} Stars</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                    Your Review Feedback
                  </label>
                  <textarea
                    required
                    rows="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Vehicle condition, mileage experience, and pickup cleanliness..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewBooking(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20"
                  >
                    {reviewSubmitting ? 'Posting...' : 'Publish Review'}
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
