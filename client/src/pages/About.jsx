import React from 'react';
import { Link } from 'react-router-dom';
import { Car, ShieldCheck, Award, Zap, Users, CheckCircle2 } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center space-y-4">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
            About RentMyRide
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 font-display">
            Smart Fleet Management & Vehicle Rentals
          </h1>
          <p className="text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
            RentMyRide is a full-stack MERN vehicle rental management platform developed as a college micro-project, translating the business logic of C++ SmartFleet Milestones into a modern web experience.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Milestone 1 & 2: Dynamic Pricing</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Implements automated category pricing multipliers (SUV 1.25x, Sedan 1.10x, Luxury 1.50x), GST tax computations, and strict backend date calculation algorithms.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Milestone 3 & 4: Double Booking Engine</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Features date overlap conflict resolution (<code>existingPickup &lt; requestedReturn && existingReturn &gt; requestedPickup</code>) and reservation locks to completely prevent conflicting bookings.
            </p>
          </div>
        </div>

        {/* Architecture Note */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 space-y-4">
          <h3 className="text-lg font-bold font-display">Technology Stack & Highlights</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> React 18 & Vite Frontend</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Node.js & Express REST APIs</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> MongoDB & Mongoose Dual Layer</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> JWT Authentication & Bcrypt</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Multer File & KYC Document Storage</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Interactive Recharts Dashboards</li>
          </ul>
        </div>

      </div>
    </div>
  );
}
