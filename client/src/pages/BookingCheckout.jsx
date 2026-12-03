import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Car,
  Calendar,
  ShieldCheck,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Clock,
  ArrowRight,
  ChevronLeft
} from 'lucide-react';

export default function BookingCheckout() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [pickupDate, setPickupDate] = useState(searchParams.get('pickupDate') || today);
  const [returnDate, setReturnDate] = useState(searchParams.get('returnDate') || tomorrow);
  const [pickupLocation, setPickupLocation] = useState('Central Hub');
  const [customerNotes, setCustomerNotes] = useState('');

  const [vehicle, setVehicle] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  useEffect(() => {
    if (vehicle && pickupDate && returnDate) {
      calculateBackendPrice();
    }
  }, [vehicle, pickupDate, returnDate]);

  const fetchVehicle = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/vehicles/${id}`);
      if (res.data.success) {
        setVehicle(res.data.data);
      }
    } catch (err) {
      setError('Failed to load vehicle details.');
    } finally {
      setLoading(false);
    }
  };

  const calculateBackendPrice = async () => {
    try {
      const res = await api.get(`/vehicles/${id}/calculate-price?pickupDate=${pickupDate}&returnDate=${returnDate}`);
      if (res.data.success) {
        setBreakdown(res.data.breakdown);
        setError('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Price calculation failed for selected dates.');
    }
  };

  const handleConfirmBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/booking-checkout/${id}` } } });
      return;
    }

    if (user.role === 'customer' && user.kycStatus !== 'Verified') {
      setError('KYC Verification Required: You must verify your Driving License before booking.');
      return;
    }

    setBookingInProgress(true);
    setError('');

    try {
      const res = await api.post('/bookings', {
        vehicleId: id,
        pickupDate,
        returnDate,
        pickupLocation,
        customerNotes
      });

      if (res.data.success) {
        const newBooking = res.data.data;
        // Proceed to simulated payment screen
        navigate(`/payment-simulation/${newBooking._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Booking reservation failed. Dates may be conflicting.');
    } finally {
      setBookingInProgress(false);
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Back Button */}
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to vehicle details</span>
          </button>
        </div>

        {/* Header */}
        <div className="border-b border-slate-200 pb-4">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
            Step 1 of 2 • Reservation
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 font-display">
            Review Your Booking Details
          </h1>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div className="flex-1">
              <span className="font-bold">Reservation Alert:</span> {error}
            </div>
            {error.includes('KYC') && (
              <Link to="/kyc-verification" className="px-3 py-1 bg-rose-600 text-white rounded-lg font-bold">
                Go to KYC
              </Link>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* LEFT 2 COLS: Vehicle & Dates Summary */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Selected Vehicle Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row gap-5 items-center shadow-sm">
              <img
                src={vehicle?.images?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80'}
                alt={vehicle?.name}
                className="w-full sm:w-44 aspect-[16/10] object-cover rounded-2xl bg-slate-100"
              />
              <div className="space-y-1.5 flex-1 text-left w-full">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                  {vehicle?.category} • {vehicle?.brand}
                </span>
                <h3 className="text-xl font-bold text-slate-900 font-display">{vehicle?.name}</h3>
                <p className="text-xs text-slate-500">Reg: {vehicle?.registrationNumber}</p>
                <div className="flex items-center gap-3 text-xs text-slate-600 pt-1">
                  <span>{vehicle?.transmission}</span>
                  <span>•</span>
                  <span>{vehicle?.fuelType}</span>
                  <span>•</span>
                  <span>{vehicle?.seatingCapacity} Seats</span>
                </div>
              </div>
            </div>

            {/* Date Selection Adjuster */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 font-display uppercase tracking-wider">
                Rental Period & Pickup
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Return Date
                  </label>
                  <input
                    type="date"
                    min={pickupDate || today}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Pickup & Return Hub Location
                </label>
                <input
                  type="text"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="e.g. BKC Main Hub, Mumbai"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Special Notes or Flight / Arrival Details (Optional)
                </label>
                <textarea
                  rows="2"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Need child safety seat, early luggage drop, etc."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>
            </div>

          </div>

          {/* RIGHT COL: Dynamic Price Breakdown & CTA */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-6">
            <h3 className="text-base font-bold text-slate-900 font-display pb-3 border-b border-slate-100">
              Price Breakdown
            </h3>

            {breakdown ? (
              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Rental Duration</span>
                  <span className="font-semibold text-slate-900">{breakdown.rentalDays} Day(s)</span>
                </div>

                <div className="flex justify-between">
                  <span>Base Daily Rate</span>
                  <span className="font-semibold text-slate-900">₹{breakdown.baseDailyRate}</span>
                </div>

                <div className="flex justify-between text-blue-600 font-semibold">
                  <span>Category Multiplier ({vehicle?.category})</span>
                  <span>{breakdown.effectiveMultiplier}x</span>
                </div>

                <div className="flex justify-between">
                  <span>Optimized Daily Rate</span>
                  <span className="font-semibold text-slate-900">₹{breakdown.optimizedDailyRate}</span>
                </div>

                <div className="flex justify-between">
                  <span>Subtotal Rental Charges</span>
                  <span className="font-semibold text-slate-900">₹{breakdown.baseRentalAmount?.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between">
                  <span>GST Taxes ({breakdown.taxRatePercent}%)</span>
                  <span className="font-semibold text-slate-900">₹{breakdown.taxAmount?.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between text-slate-500">
                  <span>Refundable Security Deposit</span>
                  <span className="font-semibold text-slate-900">₹{breakdown.securityDeposit?.toLocaleString('en-IN')}</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-slate-900 font-bold">
                  <span className="text-sm">Total Payable</span>
                  <span className="text-2xl font-extrabold text-blue-600 font-display">
                    ₹{breakdown.totalAmount?.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                Calculating backend pricing...
              </div>
            )}

            {/* KYC status reminder */}
            {isAuthenticated && user?.kycStatus !== 'Verified' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs space-y-1">
                <p className="font-bold">KYC Not Verified</p>
                <p className="text-[11px]">You must complete KYC before booking can be finalized.</p>
              </div>
            )}

            <button
              onClick={handleConfirmBooking}
              disabled={bookingInProgress || !breakdown}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
            >
              {bookingInProgress ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Confirm & Pay (Simulation)</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-400 text-center">
              🔒 Powered by double-booking conflict algorithms & simulated payment gateway.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
