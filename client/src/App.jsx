import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public & Customer Pages
import Home from './pages/Home';
import BrowseVehicles from './pages/BrowseVehicles';
import VehicleDetails from './pages/VehicleDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import KYCPage from './pages/KYCPage';
import BookingCheckout from './pages/BookingCheckout';
import PaymentConfirmation from './pages/PaymentConfirmation';
import ReceiptView from './pages/ReceiptView';
import About from './pages/About';
import Contact from './pages/Contact';
import HowItWorks from './pages/HowItWorks';

// Dashboards
import CustomerDashboard from './dashboards/customer/CustomerDashboard';
import OwnerDashboard from './dashboards/owner/OwnerDashboard';
import AdminDashboard from './dashboards/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/vehicles" element={<BrowseVehicles />} />
              <Route path="/vehicles/:id" element={<VehicleDetails />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Customer Protected Routes */}
              <Route
                path="/kyc-verification"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <KYCPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking-checkout/:id"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <BookingCheckout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment-simulation/:bookingId"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <PaymentConfirmation />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/receipt/:paymentId"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
                    <ReceiptView />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Owner Protected Routes */}
              <Route
                path="/owner/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'admin']}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
