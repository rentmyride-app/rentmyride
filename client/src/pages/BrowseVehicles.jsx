import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import VehicleCard from '../components/common/VehicleCard';
import {
  Search,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  Car,
  Fuel,
  Gauge,
  CheckCircle2,
  X
} from 'lucide-react';

export default function BrowseVehicles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [vehicleType, setVehicleType] = useState(searchParams.get('vehicleType') || '');
  const [fuelType, setFuelType] = useState(searchParams.get('fuelType') || '');
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '10000');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync with URL params
  useEffect(() => {
    fetchVehicles();
  }, [category, vehicleType, fuelType, transmission, maxPrice, availability]);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (vehicleType) params.append('vehicleType', vehicleType);
      if (fuelType) params.append('fuelType', fuelType);
      if (transmission) params.append('transmission', transmission);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (availability) params.append('availabilityStatus', availability);

      const res = await api.get(`/vehicles?${params.toString()}`);
      if (res.data.success) {
        setVehicles(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVehicles();
  };

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setVehicleType('');
    setFuelType('');
    setTransmission('');
    setMaxPrice('10000');
    setAvailability('');
    setSearchParams({});
  };

  const categories = ['Hatchback', 'Sedan', 'SUV', 'Luxury Car', 'Bike', 'Scooter'];
  const fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
  const transmissions = ['Manual', 'Automatic'];

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-1">
                Verified Fleet Inventory
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 font-display">
                Explore All Vehicles
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Showing {vehicles.length} approved vehicles ready for rental
              </p>
            </div>

            {/* Keyword Search Form */}
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search Swift, Creta, BMW, Royal Enfield..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-sm transition-all"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="lg:hidden p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50"
              >
                <SlidersHorizontal className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* SIDEBAR FILTERS (Desktop) */}
          <aside className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6 ${mobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-blue-600" />
                Filters
              </h3>
              <button
                onClick={handleReset}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2.5">
                Vehicle Category
              </label>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    category === '' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      category === cat ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Vehicle Type Filter */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2.5">
                Vehicle Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['', 'Car', 'Two-Wheeler'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setVehicleType(t)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                      vehicleType === t
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t === '' ? 'Any' : t}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Daily Price Range */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                  Max Daily Rate
                </label>
                <span className="text-sm font-bold text-blue-600 font-display">
                  ₹{Number(maxPrice).toLocaleString('en-IN')}/day
                </span>
              </div>
              <input
                type="range"
                min="400"
                max="10000"
                step="200"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>₹400</span>
                <span>₹10,000+</span>
              </div>
            </div>

            {/* Fuel Type */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
                Fuel Type
              </label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Fuel Types</option>
                {fuelTypes.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {/* Transmission */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
                Transmission
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['', 'Manual', 'Automatic'].map((trans) => (
                  <button
                    key={trans}
                    type="button"
                    onClick={() => setTransmission(trans)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                      transmission === trans
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {trans === '' ? 'All' : trans}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
                Availability
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Any Status</option>
                <option value="Available">Available Only</option>
                <option value="Rented">Currently Rented</option>
                <option value="Under Maintenance">Under Maintenance</option>
              </select>
            </div>

          </aside>

          {/* MAIN VEHICLES GRID */}
          <main className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-2xl h-80 animate-pulse border border-slate-200"></div>
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
                <Car className="w-14 h-14 text-slate-300 mx-auto" />
                <h3 className="text-lg font-bold text-slate-800 font-display">No matching vehicles found</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  No vehicles match the selected filters. Try widening your price range or clearing some filters.
                </p>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-blue-500"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {vehicles.map((v) => (
                  <VehicleCard key={v._id} vehicle={v} />
                ))}
              </div>
            )}
          </main>

        </div>
      </div>
    </div>
  );
}
