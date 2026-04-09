import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Vendors from './pages/Vendors';
import VendorProfile from './pages/VendorProfile';
import EventPlanning from './pages/EventPlanning';
import MyEvents from './pages/MyEvents';
import ExploreServices from './pages/ExploreServices';
import Footer from './components/Footer';

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/vendors/:id" element={<VendorProfile />} />
            <Route path="/plan" element={<EventPlanning />} />
            <Route path="/my-events" element={<MyEvents />} />
            <Route path="/services" element={<ExploreServices />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
