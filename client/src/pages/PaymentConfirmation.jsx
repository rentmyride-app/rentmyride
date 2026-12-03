import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Printer,
  ArrowRight,
  RefreshCw,
  Wallet,
  Smartphone
} from 'lucide-react';

export default function PaymentConfirmation() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Card (Simulation)');

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bookings/${bookingId}`);
      if (res.data.success) {
        setBooking(res.data.data);
        if (res.data.data.paymentStatus === 'Paid') {
          setPaymentResult(res.data.data.payment || { status: 'Paid' });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load booking details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayment = async (simulateFailure = false) => {
    setProcessing(true);
    setError('');

    try {
      const res = await api.post('/payments/simulate', {
        bookingId,
        paymentMethod,
        simulateFailure
      });

      if (res.data.success) {
        setPaymentResult(res.data.data);
        setBooking(prev => ({ ...prev, paymentStatus: 'Paid', bookingStatus: 'Confirmed' }));
      }
    } catch (err) {
      if (simulateFailure) {
        setError('Simulated failure tested: Test transaction was declined as requested.');
      } else {
        setError(err.response?.data?.message || 'Payment simulation failed.');
      }
    } finally {
      setProcessing(false);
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
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
            <CreditCard className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 font-display">
            Simulated Payment Gateway
          </h1>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Demonstration Simulation Mode — No real bank details collected</span>
          </div>
        </div>

        {/* SUCCESS STATE */}
        {paymentResult && (paymentResult.status === 'Paid' || booking?.paymentStatus === 'Paid') ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-8 shadow-xl text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-md shadow-emerald-500/20">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest block">
                Transaction Successful
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 font-display">
                Booking Confirmed!
              </h2>
              <p className="text-xs text-slate-500">
                Booking Ref: <span className="font-bold text-slate-800">{booking?.bookingId}</span>
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-left space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Vehicle Reserved:</span>
                <span className="font-bold text-slate-900">{booking?.vehicle?.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Pickup Date:</span>
                <span className="font-medium text-slate-800">
                  {new Date(booking?.pickupDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Return Date:</span>
                <span className="font-medium text-slate-800">
                  {new Date(booking?.returnDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Mode:</span>
                <span className="font-medium text-slate-800">{paymentMethod}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                <span>Amount Paid:</span>
                <span className="text-lg text-emerald-600">₹{booking?.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to={`/receipt/${paymentResult.paymentId || booking?.payment?.paymentId || 'PAY-LATEST'}`}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>View & Print Official Receipt</span>
              </Link>

              <Link
                to="/customer/dashboard"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all"
              >
                <span>Go to My Bookings</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* PAYMENT FORM & SIMULATION CONTROLS */
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl space-y-6">
            
            {/* Amount Banner */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 block">Total Amount Due</span>
                <p className="text-xs text-blue-400 font-semibold">{booking?.vehicle?.name} • {booking?.rentalDays} Day(s)</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-extrabold text-white font-display">
                  ₹{booking?.totalAmount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Simulation Channel Selector */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider">
                Select Simulated Payment Method
              </label>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: 'Card (Simulation)', icon: CreditCard, desc: 'Demo Visa / RuPay' },
                  { name: 'UPI (Simulation)', icon: Smartphone, desc: 'Demo GPay / PhonePe' },
                  { name: 'Net Banking (Simulation)', icon: Wallet, desc: 'Demo HDFC / SBI' }
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setPaymentMethod(m.name)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                        paymentMethod === m.name
                          ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-1 ring-blue-600'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 mb-2 ${paymentMethod === m.name ? 'text-blue-600' : 'text-slate-400'}`} />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{m.name.split(' ')[0]}</p>
                        <p className="text-[10px] text-slate-500">{m.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Simulated Card Fields (Cosmetic Demo Mockup) */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Simulated Test Credentials
              </span>
              <div className="grid grid-cols-2 gap-3 text-slate-600">
                <div>
                  <span className="text-[10px] text-slate-400 block">Test Account Holder</span>
                  <span className="font-semibold">{booking?.customer?.name || 'Rahul Sharma'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Currency</span>
                  <span className="font-semibold">INR (₹) Indian Rupee</span>
                </div>
              </div>
            </div>

            {/* Test Simulation Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => handleSimulatePayment(false)}
                disabled={processing}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                {processing ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Simulate Successful Payment (₹{booking?.totalAmount})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSimulatePayment(true)}
                disabled={processing}
                className="w-full py-2.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Simulate Failed Payment (Test Failure State)</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
