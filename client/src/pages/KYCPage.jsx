import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Info
} from 'lucide-react';

export default function KYCPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [kycData, setKycData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form states
  const [fullName, setFullName] = useState(user?.name || '');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [idType, setIdType] = useState('Aadhaar Card');
  const [idNumber, setIdNumber] = useState('');
  const [licenseDoc, setLicenseDoc] = useState(null);
  const [idDoc, setIdDoc] = useState(null);

  useEffect(() => {
    fetchKYC();
  }, []);

  const fetchKYC = async () => {
    setLoading(true);
    try {
      const res = await api.get('/kyc/my-status');
      if (res.data.success && res.data.data) {
        setKycData(res.data.data);
        setFullName(res.data.data.fullName);
        setLicenseNumber(res.data.data.licenseNumber);
        setIdType(res.data.data.idType);
        setIdNumber(res.data.data.idNumber);
      }
    } catch (err) {
      console.error('Failed to fetch KYC:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('licenseNumber', licenseNumber);
    formData.append('idType', idType);
    formData.append('idNumber', idNumber);
    if (licenseDoc) formData.append('licenseDoc', licenseDoc);
    if (idDoc) formData.append('idDoc', idDoc);

    try {
      const res = await api.post('/kyc/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setMessage('KYC documents submitted successfully! Status updated to Pending Verification.');
        setKycData(res.data.data);
        await refreshUser();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit KYC documents.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStatus = user?.kycStatus || kycData?.status || 'Not Submitted';

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Header */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 font-display">
            Customer KYC Verification
          </h1>
          <p className="text-xs text-slate-500">
            Mandatory driving license and identity verification for booking eligibility.
          </p>
        </div>

        {/* STATUS BANNER */}
        <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
          currentStatus === 'Verified'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : currentStatus === 'Pending Verification'
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : currentStatus === 'Rejected'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-slate-100 border-slate-200 text-slate-700'
        }`}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
            {currentStatus === 'Verified' && <CheckCircle2 className="w-8 h-8 text-emerald-600" />}
            {currentStatus === 'Pending Verification' && <Clock className="w-8 h-8 text-amber-600 animate-pulse" />}
            {currentStatus === 'Rejected' && <XCircle className="w-8 h-8 text-rose-600" />}
            {currentStatus === 'Not Submitted' && <AlertTriangle className="w-8 h-8 text-slate-500" />}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm">KYC Status:</span>
              <span className="font-extrabold text-sm uppercase tracking-wide">{currentStatus}</span>
            </div>
            <p className="text-xs mt-0.5 opacity-90">
              {currentStatus === 'Verified' && 'Congratulations! Your profile is verified. You can rent any vehicle across the platform.'}
              {currentStatus === 'Pending Verification' && 'Your documents have been submitted and are pending admin review.'}
              {currentStatus === 'Rejected' && `Your submission was rejected: "${kycData?.adminRemarks || 'Document illegible'}". Please update below.`}
              {currentStatus === 'Not Submitted' && 'You have not submitted KYC documents yet. Bookings will remain disabled until verified.'}
            </p>
          </div>

          {currentStatus === 'Verified' && (
            <Link
              to="/vehicles"
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-500 shadow-sm"
            >
              Browse Fleet
            </Link>
          )}
        </div>

        {/* Notice Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-800 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Demonstration Disclaimer</p>
            <p className="mt-0.5 text-blue-700">
              This is a college demonstration micro-project. Simulated/manual KYC verification is implemented. Do not upload actual sensitive confidential credentials. Mock test documents are accepted.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-6 font-display pb-4 border-b border-slate-100">
            Submit Documents for Verification
          </h2>

          {message && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                  Driving Licence Number
                </label>
                <input
                  type="text"
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="MH02-2018-0045921"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                  Government ID Type
                </label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Voter ID">Voter ID</option>
                  <option value="Pan Card">PAN Card</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                  Government ID Number
                </label>
                <input
                  type="text"
                  required
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="9845-1234-5678"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Document Uploads */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              
              {/* Driving License File */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
                  Driving License Document (JPG/PNG/PDF)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:bg-slate-50 transition-colors">
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setLicenseDoc(e.target.files[0])}
                    className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {licenseDoc && (
                    <p className="text-xs text-emerald-600 font-semibold mt-2">
                      Selected: {licenseDoc.name}
                    </p>
                  )}
                </div>
              </div>

              {/* ID Proof File */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
                  {idType} Proof Document (JPG/PNG/PDF)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:bg-slate-50 transition-colors">
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setIdDoc(e.target.files[0])}
                    className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {idDoc && (
                    <p className="text-xs text-emerald-600 font-semibold mt-2">
                      Selected: {idDoc.name}
                    </p>
                  )}
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Submit Verification Request</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
