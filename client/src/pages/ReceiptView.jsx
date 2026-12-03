import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import {
  Car,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  ChevronLeft
} from 'lucide-react';

export default function ReceiptView() {
  const { paymentId } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        const res = await api.get(`/payments/receipt/${paymentId}`);
        if (res.data.success) {
          setReceipt(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Receipt not found');
      } finally {
        setLoading(false);
      }
    };
    fetchReceipt();
  }, [paymentId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center max-w-md">
          <p className="text-slate-700 font-semibold mb-4">{error || 'Receipt not found.'}</p>
          <Link to="/customer/dashboard" className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Navigation & Print Controls */}
        <div className="flex items-center justify-between no-print">
          <Link
            to="/customer/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-500/20"
          >
            <Printer className="w-4 h-4" />
            <span>Print or Save PDF Receipt</span>
          </button>
        </div>

        {/* PRINTABLE RECEIPT CARD */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-xl print-card space-y-8">
          
          {/* Top Brand & Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold font-display text-slate-900">RentMyRide</span>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Official Rental Receipt</p>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                PAID & CONFIRMED
              </span>
              <p className="text-xs text-slate-400 mt-1">Receipt #{receipt.receiptNumber}</p>
            </div>
          </div>

          {/* Customer & Transaction Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Billed To</span>
              <p className="font-bold text-slate-900 mt-1">{receipt.customer?.name}</p>
              <p className="text-slate-500">{receipt.customer?.email}</p>
              <p className="text-slate-500">{receipt.customer?.phone}</p>
            </div>

            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Payment Details</span>
              <p className="font-bold text-slate-900 mt-1">{receipt.paymentMethod}</p>
              <p className="text-slate-500 font-mono text-[11px] truncate">TXN: {receipt.transactionId}</p>
              <p className="text-slate-500">{new Date(receipt.paymentDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
            </div>

            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Vehicle Reserved</span>
              <p className="font-bold text-slate-900 mt-1">{receipt.vehicle?.name}</p>
              <p className="text-slate-500">{receipt.vehicle?.brand} • {receipt.vehicle?.category}</p>
              <p className="text-slate-500 font-mono text-[11px]">Reg: {receipt.vehicle?.registrationNumber}</p>
            </div>
          </div>

          {/* Rental Duration Banner */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Scheduled Dates</span>
              <span className="font-bold text-slate-800">
                {new Date(receipt.booking?.pickupDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })} → {new Date(receipt.booking?.returnDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
              </span>
            </div>
            <div className="sm:text-right">
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Duration</span>
              <span className="font-bold text-blue-600">{receipt.booking?.rentalDays} Rental Day(s)</span>
            </div>
          </div>

          {/* Itemized Calculation Table */}
          <div className="space-y-3 text-xs border-t border-slate-100 pt-6">
            <div className="flex justify-between text-slate-600">
              <span>Base Daily Rental Rate</span>
              <span className="font-semibold text-slate-800">₹{receipt.booking?.baseDailyRate} / day</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Optimized Daily Rate (Dynamic Category Adjusted)</span>
              <span className="font-semibold text-slate-800">₹{receipt.booking?.optimizedDailyRate} / day</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Subtotal Rental Amount ({receipt.booking?.optimizedDailyRate} × {receipt.booking?.rentalDays} days)</span>
              <span className="font-semibold text-slate-800">₹{receipt.booking?.baseRentalAmount?.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Goods & Services Tax (GST 18%)</span>
              <span className="font-semibold text-slate-800">₹{receipt.booking?.taxAmount?.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Refundable Security Deposit</span>
              <span className="font-semibold text-slate-800">₹{receipt.booking?.securityDeposit?.toLocaleString('en-IN')}</span>
            </div>

            {receipt.booking?.lateFee > 0 && (
              <div className="flex justify-between text-rose-600 font-semibold">
                <span>Late Return Charges</span>
                <span>₹{receipt.booking?.lateFee?.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="pt-4 border-t-2 border-slate-900 flex justify-between items-baseline text-slate-900 font-bold">
              <span className="text-sm uppercase tracking-wider">Total Amount Paid</span>
              <span className="text-2xl font-extrabold text-blue-600 font-display">
                ₹{receipt.amountPaid?.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Footer Note */}
          <div className="pt-6 border-t border-slate-100 text-[11px] text-slate-400 space-y-1">
            <p>✓ This is a computer-generated simulated receipt for college micro-project evaluation.</p>
            <p>Security deposit is fully refunded within 2 business days of clean vehicle return inspection.</p>
          </div>

        </div>

      </div>
    </div>
  );
}
