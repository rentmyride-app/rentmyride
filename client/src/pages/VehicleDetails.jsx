import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import {
  Car,
  Calendar,
  Fuel,
  Users,
  Gauge,
  MapPin,
  Star,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Info,
  ChevronRight
} from 'lucide-react';

export default function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [vehicle, setVehicle] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Date selection states
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [pickupDate, setPickupDate] = useState(today);
  const [returnDate, setReturnDate] = useState(tomorrow);

  // Live price breakdown & availability states
  const [breakdown, setBreakdown] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    fetchVehicleDetails();
  }, [id]);

  useEffect(() => {
    if (vehicle && pickupDate && returnDate) {
      calculateLivePrice();
      checkDateAvailability();
    }
  }, [vehicle, pickupDate, returnDate]);

  const fetchVehicleDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/vehicles/${id}`);
      if (res.data.success) {
        setVehicle(res.data.data);
        setReviews(res.data.reviews || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Vehicle not found');
    } finally {
      setLoading(false);
    }
  };

  const calculateLivePrice = async () => {
    try {
      const res = await api.get(`/vehicles/${id}/calculate-price?pickupDate=${pickupDate}&returnDate=${returnDate}`);
      if (res.data.success) {
        setBreakdown(res.data.breakdown);
      }
    } catch (err) {
      console.error('Price calculation failed:', err.message);
    }
  };

  const checkDateAvailability = async () => {
    setCheckingAvailability(true);
    try {
      const res = await api.get(`/vehicles/${id}/availability?pickupDate=${pickupDate}&returnDate=${returnDate}`);
      setAvailability(res.data);
    } catch (err) {
      setAvailability({ available: false, reason: err.response?.data?.message || 'Unavailable' });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleProceedToBooking = () => {
    navigate(`/booking-checkout/${id}?pickupDate=${pickupDate}&returnDate=${returnDate}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center max-w-md shadow-sm">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Vehicle Not Found</h2>
          <p className="text-slate-500 text-sm mt-2">{error || 'This vehicle listing may have been removed or deactivated.'}</p>
          <Link to="/vehicles" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold">
            Return to Fleet
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable = availability ? availability.available : vehicle.availabilityStatus === 'Available';

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-medium">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link to="/vehicles" className="hover:text-blue-600">Vehicles</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-semibold">{vehicle.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          
          {/* LEFT 2 COLUMNS: Visuals & Specifications */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Main Visual Showcase */}
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
              <div className="relative aspect-[16/10] bg-slate-900">
                <img
                  src={vehicle.images && vehicle.images[0] ? vehicle.images[0] : 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80'}
                  alt={vehicle.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Badges on image */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge variant="primary">{vehicle.category}</Badge>
                  <span className="bg-slate-900/80 text-white text-xs px-3 py-1 rounded-full backdrop-blur-md font-semibold">
                    {vehicle.vehicleType}
                  </span>
                </div>

                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-md ${
                    vehicle.availabilityStatus === 'Available'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-rose-500 text-white'
                  }`}>
                    {vehicle.availabilityStatus}
                  </span>
                </div>
              </div>

              {/* Vehicle Title & Reg Banner */}
              <div className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                      {vehicle.brand} • Reg. {vehicle.registrationNumber}
                    </span>
                    <h1 className="text-3xl font-extrabold text-slate-900 font-display mt-0.5">
                      {vehicle.name}
                    </h1>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <div className="flex items-center gap-1 text-amber-500 font-bold">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span>{vehicle.rating || 4.8}</span>
                        <span className="text-slate-400 font-normal">({reviews.length || 12} reviews)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{vehicle.location || 'Mumbai Hub'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-400 block uppercase">Base Rental Rate</span>
                    <div className="text-3xl font-extrabold text-slate-900 font-display">
                      ₹{vehicle.dailyRate?.toLocaleString('en-IN')}
                      <span className="text-sm font-semibold text-slate-500">/day</span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="py-6 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 mb-2 font-display">About This Vehicle</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {vehicle.description || 'Verified vehicle with high fuel economy, pristine interior, and 24/7 roadside assistance.'}
                  </p>
                </div>

                {/* Technical Specifications Grid */}
                <div className="py-6 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 mb-4 font-display">Specifications & Features</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block mb-1">Transmission</span>
                      <p className="font-bold text-slate-800 text-sm">{vehicle.transmission}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block mb-1">Fuel Type</span>
                      <p className="font-bold text-slate-800 text-sm">{vehicle.fuelType}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block mb-1">Mileage</span>
                      <p className="font-bold text-slate-800 text-sm">{vehicle.mileage || '18 km/l'}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block mb-1">Capacity</span>
                      <p className="font-bold text-slate-800 text-sm">{vehicle.seatingCapacity} Passengers</p>
                    </div>
                  </div>

                  {vehicle.features && vehicle.features.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {vehicle.features.map((feat, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Customer Reviews Section */}
                <div className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900 font-display">
                      Verified Renter Reviews ({reviews.length})
                    </h3>
                  </div>

                  {reviews.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No reviews yet for this vehicle. Be the first to rent and leave feedback!</p>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((rev) => (
                        <div key={rev._id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-slate-800">{rev.userName || 'Verified Renter'}</span>
                            <div className="flex items-center gap-0.5 text-amber-400">
                              {[...Array(rev.rating || 5)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Real-Time Rental Price Breakdown & Date Selector */}
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xl">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 font-display">Rental Calculator</h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">
                  Dynamic Pricing
                </span>
              </div>

              {/* Date Selection */}
              <div className="space-y-4 my-5">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    Return Date
                  </label>
                  <input
                    type="date"
                    min={pickupDate || today}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Availability Notice */}
              <div className="mb-5">
                {checkingAvailability ? (
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    Checking date availability...
                  </div>
                ) : availability && !availability.available ? (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Dates Unavailable</span>
                    </div>
                    <p>{availability.reason}</p>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold">Vehicle is available for these dates!</span>
                  </div>
                )}
              </div>

              {/* Price Breakdown Calculation Display */}
              {breakdown && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2.5 text-xs text-slate-600 mb-6">
                  <div className="flex justify-between">
                    <span>Duration</span>
                    <span className="font-semibold text-slate-800">{breakdown.rentalDays} Day(s)</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Base Rate</span>
                    <span className="font-semibold text-slate-800">₹{breakdown.baseDailyRate}/day</span>
                  </div>

                  <div className="flex justify-between items-center text-blue-700">
                    <span className="flex items-center gap-1">
                      <span>Category Multiplier ({vehicle.category})</span>
                    </span>
                    <span className="font-bold">{breakdown.effectiveMultiplier}x</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Optimized Daily Rate</span>
                    <span className="font-semibold text-slate-800">₹{breakdown.optimizedDailyRate}/day</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Base Rental ({breakdown.optimizedDailyRate} × {breakdown.rentalDays})</span>
                    <span className="font-semibold text-slate-800">₹{breakdown.baseRentalAmount?.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Applicable GST (18%)</span>
                    <span className="font-semibold text-slate-800">₹{breakdown.taxAmount?.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-slate-500">
                    <span>Refundable Deposit</span>
                    <span className="font-semibold text-slate-800">₹{breakdown.securityDeposit?.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 flex justify-between items-baseline text-slate-900 font-bold">
                    <span className="text-sm">Total Payable</span>
                    <span className="text-xl font-extrabold text-blue-600 font-display">
                      ₹{breakdown.totalAmount?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )}

              {/* KYC Check Warning if logged in */}
              {isAuthenticated && user?.role === 'customer' && user?.kycStatus !== 'Verified' && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>KYC Verification Pending</span>
                  </div>
                  <p>You must complete driving license verification before booking confirmation.</p>
                  <Link to="/kyc-verification" className="text-blue-600 font-bold hover:underline block mt-1">
                    Complete KYC Now →
                  </Link>
                </div>
              )}

              {/* Booking CTA Button */}
              <button
                onClick={handleProceedToBooking}
                disabled={!isAvailable}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                  isAvailable
                    ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-600/30 hover:scale-[1.02]'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                }`}
              >
                <span>Proceed to Book Ride</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-4 text-center">
                <span className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Free cancellation up to 24 hours before pickup
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
