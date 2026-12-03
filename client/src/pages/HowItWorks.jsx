import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, ShieldCheck, CreditCard, Car, ArrowRight } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Explore & Choose Your Vehicle',
      icon: Search,
      desc: 'Browse through our approved fleet of hatchbacks, sedans, SUVs, luxury cars, and bikes with transparent daily pricing and verified photographs.'
    },
    {
      num: '02',
      title: 'Select Dates & Check Real-Time Availability',
      icon: Calendar,
      desc: 'Our backend overlap conflict algorithm verifies vehicle availability instantly so you never suffer from double booking.'
    },
    {
      num: '03',
      title: 'Submit Driving Licence (KYC)',
      icon: ShieldCheck,
      desc: 'Complete fast demo KYC verification by providing your driving licence and government identity number for trust and security.'
    },
    {
      num: '04',
      title: 'Review Price Breakdown & Simulated Checkout',
      icon: CreditCard,
      desc: 'Inspect itemized charges including category dynamic pricing, GST taxes, and refundable security deposit before simulating payment.'
    },
    {
      num: '05',
      title: 'Pickup & Hit The Open Road',
      icon: Car,
      desc: 'Download your official printable booking receipt and collect your vehicle from our designated city hub.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
            Seamless Rental Experience
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display">
            How RentMyRide Works
          </h1>
          <p className="text-xs text-slate-500 max-w-lg mx-auto">
            From smart date reservation to vehicle return and late-fee calculations, here is how the system handles your journey.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex items-start gap-6 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 font-bold font-display text-lg">
                  {s.num}
                </div>
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-base font-bold text-slate-900 font-display">{s.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link
            to="/vehicles"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20"
          >
            <span>Explore Vehicles Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
