import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import VehicleCard from '../components/common/VehicleCard';
import {
  Car,
  Search,
  Calendar,
  MapPin,
  ShieldCheck,
  Zap,
  Clock,
  Award,
  ChevronRight,
  Star,
  CheckCircle2,
  SlidersHorizontal,
  Compass,
  ArrowRight
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search panel states
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [location, setLocation] = useState('Mumbai');
  const [pickupDate, setPickupDate] = useState(today);
  const [returnDate, setReturnDate] = useState(tomorrowDate);
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/vehicles');
        if (res.data.success) {
          setVehicles(res.data.data.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to load featured vehicles:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.append('location', location);
    if (pickupDate) params.append('pickupDate', pickupDate);
    if (returnDate) params.append('returnDate', returnDate);
    if (categoryFilter) params.append('category', categoryFilter);
    navigate(`/vehicles?${params.toString()}`);
  };

  const categories = [
    { name: 'All Vehicles', icon: Compass, query: '' },
    { name: 'SUVs', icon: Car, query: 'SUV' },
    { name: 'Sedans', icon: Car, query: 'Sedan' },
    { name: 'Luxury Cars', icon: Award, query: 'Luxury Car' },
    { name: 'Bikes', icon: Zap, query: 'Bike' },
    { name: 'Scooters', icon: Clock, query: 'Scooter' }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* 1. HERO SECTION */}
      <section className="relative bg-slate-900 text-white pt-12 pb-24 lg:pt-20 lg:pb-32 overflow-hidden">
        {/* Background Overlay Graphic */}
        <div className="absolute inset-0 z-0 opacity-25 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-900/40 border border-blue-700/50 text-blue-400 text-xs font-semibold backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>SmartFleet College Project • Verified MERN Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-display leading-tight">
              Your Journey. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">Your Ride.</span> Your Freedom.
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed">
              Find, compare and rent your perfect vehicle. From everyday scooters to premium cars, your next journey starts here.
            </p>
          </div>

          {/* VEHICLE SEARCH PANEL */}
          <div className="mt-10 max-w-4xl mx-auto bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-100 text-slate-800">
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  Pickup Location
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Mumbai">Mumbai (All Hubs)</option>
                  <option value="Pune">Pune (Central & Baner)</option>
                  <option value="Bangalore">Bangalore Hub</option>
                </select>
              </div>

              {/* Pickup Date */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  min={today}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Return Date */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  Return Date
                </label>
                <input
                  type="date"
                  value={returnDate}
                  min={pickupDate || today}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Search Button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Vehicles</span>
                </button>
              </div>

            </form>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setCategoryFilter(cat.query);
                    navigate(cat.query ? `/vehicles?category=${cat.query}` : '/vehicles');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-xs font-semibold backdrop-blur-sm transition-all hover:scale-105"
                >
                  <Icon className="w-3.5 h-3.5 text-blue-400" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* 2. FEATURED FLEET SECTION */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
              Top Rated Inventory
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 font-display">
              Featured Rental Vehicles
            </h2>
          </div>
          <Link
            to="/vehicles"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 group"
          >
            <span>View All Fleet</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-slate-200"></div>
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No vehicles found. Try seeding the database.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle._id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="py-20 bg-slate-900 text-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block mb-1">
              Effortless Booking
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display">
              How RentMyRide Works
            </h2>
            <p className="text-slate-400 text-sm mt-3">
              5 transparent steps from discovering your dream ride to hitting the open highway.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { step: '01', title: 'Explore Vehicles', desc: 'Browse curated hatchbacks, sedans, SUVs, luxury cars, and bikes with real specs.' },
              { step: '02', title: 'Choose Your Dates', desc: 'Pick your dates with smart collision-free overlap prevention.' },
              { step: '03', title: 'Complete Verification', desc: 'Fast demo KYC approval with driving licence & identity check.' },
              { step: '04', title: 'Confirm & Pay', desc: 'Review transparent dynamic price breakdown and simulate instant payment.' },
              { step: '05', title: 'Enjoy Your Ride', desc: 'Pick up your sanitized vehicle and cruise with 24/7 support.' }
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 relative flex flex-col justify-between hover:border-blue-500/50 transition-colors"
              >
                <div>
                  <span className="text-3xl font-extrabold text-blue-500/40 font-display block mb-4">
                    {item.step}
                  </span>
                  <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE RENTMYRIDE */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
            Engineered For Trust
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 font-display">
            Why Choose RentMyRide?
          </h2>
          <p className="text-slate-500 text-sm mt-3">
            Combining smart C++ algorithmic precision with modern full-stack web scalability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5 font-bold">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Double-Booking Prevention</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Powered by backend reservation overlap algorithms: two customers can never accidentally book the same vehicle for conflicting date ranges.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Verified KYC Protocol</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Security first. Every customer completes simulated DL and identity verification before reservations can be confirmed.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-5 font-bold">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Dynamic Transparent Pricing</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Configurable vehicle category multipliers (SUV 1.25x, Sedan 1.10x, Luxury 1.50x), GST calculation, and transparent refundable security deposits.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CUSTOMER REVIEWS (DEMO DATA) */}
      <section className="py-20 bg-slate-100 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
              Customer Experiences
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 font-display">
              What Our Renters Say
            </h2>
            <p className="text-slate-500 text-xs mt-2 italic">
              (Clearly labelled demonstration reviews for college project evaluation)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Rahul Sharma',
                role: 'Verified Customer • Mumbai',
                vehicle: 'Maruti Swift ZXi',
                comment: 'Booking was completely hassle-free! The dynamic pricing broke down all costs cleanly without any hidden charges. Loved the smooth pickup.'
              },
              {
                name: 'Neha Kapoor',
                role: 'Verified Customer • Pune',
                vehicle: 'Hyundai Creta SX',
                comment: 'The double-booking prevention and instant date conflict checks gave me huge confidence. Vehicle was immaculately clean and fueled up.'
              },
              {
                name: 'Anand Kulkarni',
                role: 'Verified Customer • Mumbai',
                vehicle: 'Toyota Innova Crysta',
                comment: 'Took the Innova for our 7-person family road trip to Mahabaleshwar. Printable receipt was super handy. Highly recommended!'
              }
            ].map((rev, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed italic mb-4">
                    "{rev.comment}"
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-sm font-bold text-slate-900">{rev.name}</h4>
                  <p className="text-xs text-blue-600 font-medium">{rev.vehicle}</p>
                  <p className="text-[11px] text-slate-400">{rev.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display">
            Ready for your next journey?
          </h2>
          <p className="text-blue-100 max-w-xl mx-auto text-base">
            Create an account in 30 seconds, complete demo KYC verification, and reserve your ride today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/vehicles"
              className="px-6 py-3 rounded-xl bg-white text-blue-600 font-bold hover:bg-slate-100 shadow-lg shadow-blue-900/30 transition-all hover:scale-105"
            >
              Browse All Vehicles
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold border border-blue-500 transition-all"
            >
              One-Click Demo Logins
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
