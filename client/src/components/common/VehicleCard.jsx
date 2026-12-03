import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Fuel, Users, Gauge, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import Badge from './Badge';

export default function VehicleCard({ vehicle }) {
  const navigate = useNavigate();

  const getCategoryBadgeVariant = (cat) => {
    switch (cat) {
      case 'SUV': return 'primary';
      case 'Sedan': return 'purple';
      case 'Luxury Car': return 'warning';
      case 'Bike': return 'success';
      case 'Scooter': return 'default';
      default: return 'default';
    }
  };

  const isAvailable = vehicle.availabilityStatus === 'Available';

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1">
      
      {/* Vehicle Image with Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={vehicle.images && vehicle.images[0] ? vehicle.images[0] : 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'}
          alt={vehicle.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant={getCategoryBadgeVariant(vehicle.category)}>
            {vehicle.category}
          </Badge>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-900/80 text-white backdrop-blur-sm">
            {vehicle.vehicleType}
          </span>
        </div>

        {/* Availability Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide backdrop-blur-md shadow-sm ${
              isAvailable
                ? 'bg-emerald-500/90 text-white'
                : vehicle.availabilityStatus === 'Under Maintenance'
                ? 'bg-amber-500/90 text-white'
                : 'bg-rose-500/90 text-white'
            }`}
          >
            {vehicle.availabilityStatus}
          </span>
        </div>

        {/* Rating overlay bottom left */}
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-bold text-slate-800">{vehicle.rating || 4.8}</span>
          <span className="text-[10px] text-slate-500">({vehicle.totalRatingsCount || 10})</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase text-blue-600 tracking-wider">
                {vehicle.brand}
              </p>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                {vehicle.name}
              </h3>
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {vehicle.description || 'Verified vehicle with high fuel economy, pristine interior, and 24/7 roadside assistance.'}
          </p>

          {/* Key Specifications Grid */}
          <div className="grid grid-cols-3 gap-2 my-4 py-3 border-y border-slate-100 text-slate-600 text-xs">
            <div className="flex items-center gap-1.5" title="Transmission">
              <Gauge className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate">{vehicle.transmission}</span>
            </div>
            <div className="flex items-center gap-1.5" title="Fuel Type">
              <Fuel className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate">{vehicle.fuelType}</span>
            </div>
            <div className="flex items-center gap-1.5" title="Seating Capacity">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{vehicle.seatingCapacity} Seats</span>
            </div>
          </div>
        </div>

        {/* Pricing & Actions */}
        <div className="pt-2 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-slate-500 uppercase tracking-wider block">Daily Rate</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-slate-900 font-display">
                ₹{vehicle.dailyRate?.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-slate-500 font-medium">/day</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/vehicles/${vehicle._id}`}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              Details
            </Link>
            <button
              onClick={() => navigate(`/booking-checkout/${vehicle._id}`)}
              disabled={!isAvailable}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
                isAvailable
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 hover:scale-105'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Book</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
