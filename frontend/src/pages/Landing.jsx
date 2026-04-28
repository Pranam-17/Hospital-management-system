import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Calendar, ShieldCheck, Users } from 'lucide-react';

const Landing = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="glass sticky top-0 z-50">
        <div className="container flex justify-between items-center py-4">
          <div className="flex items-center gap-2">
            <Activity className="text-primary" size={32} />
            <h1 className="text-xl font-bold">MediCare Health</h1>
          </div>
          <nav className="flex gap-4">
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/login?register=true" className="btn btn-primary">Book Appointment</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container py-20 text-center">
          <h2 className="text-5xl font-bold mb-6">Modern Healthcare at your Fingertips</h2>
          <p className="text-xl text-muted max-w-2xl mx-auto mb-10">
            Streamline your medical appointments, access records instantly, and experience seamless healthcare management.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/login" className="btn btn-primary">Get Started</Link>
          </div>
        </section>

        {/* Features */}
        <section className="bg-white py-20 border-t border-solid border-border">
          <div className="container">
            <h3 className="text-3xl font-bold text-center mb-12">Comprehensive Management System</h3>
            <div className="flex justify-center gap-6 flex-wrap">
              <div className="card max-w-xs flex-1 text-center">
                <Calendar className="mx-auto mb-4 text-primary" size={48} />
                <h4 className="text-xl font-bold mb-2">Smart Scheduling</h4>
                <p className="text-muted">Book and manage appointments without the hassle of long waiting times.</p>
              </div>
              <div className="card max-w-xs flex-1 text-center">
                <Users className="mx-auto mb-4 text-secondary" size={48} />
                <h4 className="text-xl font-bold mb-2">Patient Records</h4>
                <p className="text-muted">Digital, secure access to your entire medical history in one place.</p>
              </div>
              <div className="card max-w-xs flex-1 text-center">
                <ShieldCheck className="mx-auto mb-4 text-success" size={48} />
                <h4 className="text-xl font-bold mb-2">Secure Billing</h4>
                <p className="text-muted">Transparent invoicing and simple payment tracking for all services.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-text-main text-white py-6 text-center">
        <p className="text-muted">&copy; 2026 MediCare Health System. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
