import React from 'react';
import { Link } from 'react-router-dom';
import { Car, ShieldCheck, Phone, Mail, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-16 pb-8 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-900">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <Car className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold font-display text-white tracking-tight">
                Rent<span className="text-blue-500">My</span>Ride
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              India's premier smart vehicle rental platform. From zippy daily hatchbacks to luxury highway cruisers and high-performance two-wheelers, unlock your journey with verified trust.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-950/60 border border-blue-900 text-blue-400 text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Full-Stack College Demonstration Micro-Project</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4 font-display">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/vehicles" className="hover:text-white transition-colors">All Vehicles</Link></li>
              <li><Link to="/vehicles?category=SUV" className="hover:text-white transition-colors">SUVs & MUVs</Link></li>
              <li><Link to="/vehicles?category=Sedan" className="hover:text-white transition-colors">Premium Sedans</Link></li>
              <li><Link to="/vehicles?category=Luxury Car" className="hover:text-white transition-colors">Luxury Fleet</Link></li>
              <li><Link to="/vehicles?category=Bike" className="hover:text-white transition-colors">Bikes & Scooters</Link></li>
            </ul>
          </div>

          {/* Quick Company */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4 font-display">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Support & Help</Link></li>
              <li><Link to="/kyc-verification" className="hover:text-white transition-colors">KYC Verification</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Portal Login</Link></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4 font-display">
              Contact & Hub
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Bandra-Kurla Complex (BKC), Mumbai, Maharashtra 400051</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span>+91 1800-RENT-RIDE</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>support@rentmyride.in</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} RentMyRide Inc. Developed for College Micro-Project Demonstration.</p>
          <div className="flex items-center space-x-6">
            <span>Powered by MERN Stack (React, Node, Express, MongoDB)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
