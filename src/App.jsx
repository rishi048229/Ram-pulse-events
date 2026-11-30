import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { VendorProvider } from './vendor/VendorContext';

// Layouts
import VendorLayout from './vendor/VendorLayout';
import VendorPortalLayout from './vendor/VendorPortalLayout';

// Public Pages
import VendorHome from './vendor/pages/VendorHome';
import JoinAsVendor from './vendor/pages/JoinAsVendor';
import PublicSupportPages from './vendor/pages/PublicSupportPages';
import AuthPage from './vendor/pages/AuthPage';

// Portal Pages
import Dashboard from './vendor/portal/Dashboard';
import BookingsManagement from './vendor/portal/BookingsManagement';
import MessageCenter from './vendor/portal/MessageCenter';
import Payments from './vendor/portal/Payments';
import ProfileManagement from './vendor/portal/ProfileManagement';
import ServicesManagement from './vendor/portal/ServicesManagement';
import Analytics from './vendor/portal/Analytics';
import Standards from './vendor/portal/Standards';
import Settings from './vendor/portal/Settings';
import OnboardingPage from './vendor/portal/OnboardingPage';
import ProfilePreview from './vendor/portal/ProfilePreview';
import ListingDetails from './vendor/portal/ListingDetails';
import LeadsPage from './vendor/portal/LeadsPage';
import PlansPage from './vendor/portal/PlansPage';
import NotificationsPage from './vendor/portal/NotificationsPage';
import AdminApp from './admin/AdminApp';

function App() {
  return (
    <VendorProvider>
      <Router>
        <Routes>
          {/* Public Vendor Website */}
          <Route path="/" element={<VendorLayout />}>
            <Route index element={<VendorHome />} />
            <Route path="join" element={<JoinAsVendor />} />
            <Route path="support" element={<PublicSupportPages />} />
          </Route>
 
          {/* Authenticated Vendor Portal */}
          <Route path="/portal" element={<VendorPortalLayout />}>
            <Route index element={<Navigate to="/portal/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="bookings" element={<BookingsManagement />} />
            <Route path="messages" element={<MessageCenter />} />
            <Route path="payments/*" element={<Payments />} />
            <Route path="profile" element={<ProfileManagement />} />
            <Route path="services" element={<ServicesManagement />} />
            <Route path="listing" element={<ListingDetails />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="plans" element={<PlansPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="standards" element={<Standards />} />
            <Route path="settings" element={<Settings />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="profile-preview" element={<ProfilePreview />} />
          </Route>

          {/* Platform admin (separate sign-in) */}
          <Route path="/admin/*" element={<AdminApp />} />

          {/* Auth Route */}
          <Route path="/login" element={<AuthPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </VendorProvider>
  );
}

export default App;
